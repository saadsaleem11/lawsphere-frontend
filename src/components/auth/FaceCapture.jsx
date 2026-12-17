import { useEffect, useRef, useState } from 'react'
import { Camera, RefreshCw, CheckCircle2, ScanFace } from 'lucide-react'
import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision'

// Must match the installed @mediapipe/tasks-vision version.
const WASM = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'
const MODEL = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task'

const STEPS = [
  { id: 'front', text: 'Look straight at the camera' },
  { id: 'left', text: 'Slowly turn your head to the left' },
  { id: 'right', text: 'Now slowly turn your head to the right' },
]
const HOLD = { front: 12, left: 5, right: 5 } // frames the pose must be held

let landmarkerPromise = null
function getLandmarker() {
  if (!landmarkerPromise) {
    landmarkerPromise = FilesetResolver.forVisionTasks(WASM).then((vision) =>
      FaceLandmarker.createFromOptions(vision, {
        baseOptions: { modelAssetPath: MODEL, delegate: 'GPU' },
        runningMode: 'VIDEO',
        numFaces: 2,
      }),
    )
    landmarkerPromise.catch(() => { landmarkerPromise = null })
  }
  return landmarkerPromise
}

// Reads where the person is looking from the face points.
// ratio ≈ 0.5 when facing the camera; it moves towards 0 or 1 as the head turns.
function readFace(points) {
  const nose = points[1]
  const a = points[33] // eye corner on the left of the camera image
  const b = points[263] // eye corner on the right of the camera image
  const width = b.x - a.x
  const ratio = (nose.x - a.x) / width
  const xs = points.map((p) => p.x)
  const ys = points.map((p) => p.y)
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2
  const cy = (Math.min(...ys) + Math.max(...ys)) / 2
  return { ratio, size: Math.max(...xs) - Math.min(...xs), cx, cy }
}

function photo(video) {
  const c = document.createElement('canvas')
  const scale = Math.min(1, 480 / video.videoWidth)
  c.width = Math.round(video.videoWidth * scale)
  c.height = Math.round(video.videoHeight * scale)
  c.getContext('2d').drawImage(video, 0, 0, c.width, c.height)
  return c.toDataURL('image/jpeg', 0.75)
}

// Live face check: a real face must be in the frame, and the head must turn left and right.
// Matching the face to the CNIC holder needs a backend service (e.g. NADRA) later.
export default function FaceCapture({ value, onChange, error }) {
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const loopRef = useRef(0)
  const landmarkerRef = useRef(null)
  const progress = useRef({ step: 0, held: 0, photo: null })
  const [state, setState] = useState(value ? 'done' : 'idle')
  const [step, setStep] = useState(0)
  const [hint, setHint] = useState('')
  const [msg, setMsg] = useState('')

  const stop = () => {
    cancelAnimationFrame(loopRef.current)
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
  }
  useEffect(() => stop, [])

  // Connect the camera once the video box is on the page, then start checking frames.
  useEffect(() => {
    if (state !== 'live') return
    const video = videoRef.current
    if (!video || !streamRef.current) return
    video.srcObject = streamRef.current
    const begin = () => run(landmarkerRef.current)
    video.onloadeddata = begin
    video.play().catch(() => {})
    if (video.readyState >= 2) begin()
    return () => { video.onloadeddata = null }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state])

  async function start() {
    setMsg('')
    setHint('')
    if (!navigator.mediaDevices?.getUserMedia) {
      setState('error')
      setMsg('This browser cannot open the camera. Use Chrome, Edge or Safari.')
      return
    }
    setState('starting')
    try {
      const [landmarker, stream] = await Promise.all([
        getLandmarker(),
        navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
          audio: false,
        }),
      ])
      streamRef.current = stream
      landmarkerRef.current = landmarker
      progress.current = { step: 0, held: 0, photo: null }
      setStep(0)
      setState('live')
    } catch (e) {
      stop()
      setState('error')
      setMsg(
        e?.name === 'NotAllowedError'
          ? 'Camera access was blocked. Allow the camera in your browser and try again.'
          : 'The face check could not start. Check your internet connection and try again.',
      )
    }
  }

  function run(landmarker) {
    const video = videoRef.current
    if (!video || !streamRef.current || !landmarker) return
    cancelAnimationFrame(loopRef.current)

    const tick = () => {
      if (!streamRef.current) return
      if (video.readyState >= 2 && video.videoWidth) {
        try {
          check(landmarker.detectForVideo(video, performance.now()), video)
        } catch {
          // skip a frame the model could not read
        }
      }
      loopRef.current = requestAnimationFrame(tick)
    }
    tick()
  }

  function check(result, video) {
    const p = progress.current
    const faces = result.faceLandmarks || []
    const say = (text) => {
      p.held = 0
      setHint(text)
    }

    if (faces.length === 0) return say('No face detected. Bring your face inside the oval.')
    if (faces.length > 1) return say('Only one person should be in the camera.')

    const f = readFace(faces[0])
    if (f.size < 0.22) return say('Move closer to the camera.')
    if (f.size > 0.75) return say('Move a little further back.')

    const id = STEPS[p.step].id
    if (id === 'front') {
      if (Math.abs(f.cx - 0.5) > 0.15 || Math.abs(f.cy - 0.5) > 0.18) return say('Centre your face in the oval.')
      if (f.ratio < 0.4 || f.ratio > 0.6) return say('Look straight at the camera.')
    }
    // The camera image is not mirrored: the person's left appears on the image's right.
    if (id === 'left' && f.ratio < 0.68) return say('')
    if (id === 'right' && f.ratio > 0.32) return say('')

    setHint('Hold still…')
    p.held += 1
    if (p.held < HOLD[id]) return

    if (id === 'front') p.photo = photo(video)
    p.held = 0
    p.step += 1

    if (p.step < STEPS.length) {
      setStep(p.step)
      setHint('')
      return
    }

    stop()
    setState('done')
    setHint('')
    onChange(p.photo)
  }

  function retake() {
    onChange(null)
    start()
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="relative mx-auto aspect-[4/3] w-full max-w-sm overflow-hidden rounded-xl border border-[#DAD5C9] bg-[#0E1A2B]">
        {state === 'live' && (
          <>
            <video ref={videoRef} playsInline muted className="h-full w-full -scale-x-100 object-cover" />
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className={`h-[72%] w-[48%] rounded-[50%] border-2 border-dashed transition-colors ${hint === 'Hold still…' ? 'border-green-400' : 'border-[#E3C98F]/90'}`} />
            </div>
            <div className="absolute inset-x-0 top-0 flex justify-center gap-1.5 pt-2">
              {STEPS.map((s, i) => (
                <span key={s.id} className={`h-1.5 w-8 rounded-full ${i < step ? 'bg-green-400' : i === step ? 'bg-[#E3C98F]' : 'bg-white/30'}`} />
              ))}
            </div>
            <div className="absolute inset-x-0 bottom-0 bg-[#0E1A2B]/85 px-3 py-2 text-center">
              <div className="text-sm text-white">Step {step + 1} of {STEPS.length}: {STEPS[step].text}</div>
              {hint && <div className="text-xs text-[#E3C98F]">{hint}</div>}
            </div>
          </>
        )}
        {state === 'done' && value && (
          <img src={value} alt="Your captured face photo" className="h-full w-full -scale-x-100 object-cover" />
        )}
        {(state === 'idle' || state === 'starting' || state === 'error') && (
          <div className="flex h-full flex-col items-center justify-center gap-2 px-6 text-center text-[#E3C98F]">
            <ScanFace size={46} strokeWidth={1.3} />
            <p className="text-sm text-slate-300">
              {state === 'starting'
                ? 'Loading face check…'
                : 'We need a live check of your face to confirm it is really you.'}
            </p>
          </div>
        )}
      </div>

      {msg && <p role="alert" className="text-center text-xs text-red-700">{msg}</p>}
      {error && !msg && <p role="alert" className="text-center text-xs text-red-700">{error}</p>}

      <div className="flex justify-center">
        {(state === 'idle' || state === 'error') && (
          <button type="button" onClick={start} className="flex h-10 items-center gap-2 rounded-lg border border-[#0E1A2B] px-4 text-sm text-[#0E1A2B] hover:bg-[#0E1A2B] hover:text-white">
            <Camera size={16} /> {state === 'error' ? 'Try again' : 'Start face check'}
          </button>
        )}
        {state === 'live' && <p className="text-xs text-slate-500">The photo is taken automatically when each step is done.</p>}
        {state === 'done' && (
          <div className="flex items-center gap-4 text-sm">
            <span className="flex items-center gap-1.5 text-green-700"><CheckCircle2 size={17} /> Face verified</span>
            <button type="button" onClick={retake} className="flex items-center gap-1.5 text-[#9C7A33] hover:underline">
              <RefreshCw size={14} /> Retake
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
