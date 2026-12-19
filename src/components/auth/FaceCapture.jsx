import { useEffect, useRef, useState } from 'react'
import { Camera, RefreshCw, CheckCircle2, ScanFace, ArrowLeft, ArrowRight } from 'lucide-react'
import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision'

// Must match the installed @mediapipe/tasks-vision version.
const WASM = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'
const MODEL = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task'

// The preview works like a mirror, so "left" means the person's own left,
// which is also the left side of the screen they are looking at.
const STEPS = [
  { id: 'left', title: 'Turn your head left', sub: 'Slowly, until the bar fills' },
  { id: 'right', title: 'Turn your head right', sub: 'Slowly, until the bar fills' },
  { id: 'front', title: 'Look straight and hold still', sub: 'Taking your photo…' },
]
const DETECT_EVERY = 70 // ms between face checks (about 14 per second): smooth, light on the phone
const HOLD_MS = { left: 450, right: 450, front: 900 }
const TURN = 0.64 // how far the nose must move from the centre for a turn to count (0.5 = straight)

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

// ratio ≈ 0.5 when facing the camera. It goes up when the person turns to their left
// and down when they turn to their right (the raw camera image is not mirrored).
function readFace(points) {
  const nose = points[1]
  const a = points[33]
  const b = points[263]
  const ratio = (nose.x - a.x) / (b.x - a.x)
  let minX = 1, maxX = 0, minY = 1, maxY = 0
  for (const p of points) {
    if (p.x < minX) minX = p.x
    if (p.x > maxX) maxX = p.x
    if (p.y < minY) minY = p.y
    if (p.y > maxY) maxY = p.y
  }
  return { ratio, size: maxX - minX, cx: (minX + maxX) / 2, cy: (minY + maxY) / 2, box: [minX, minY, maxX, maxY] }
}

// How sharp the face area of the frame is (higher = sharper). Used to keep the clearest frame.
const probe = typeof document !== 'undefined' ? document.createElement('canvas') : null
function sharpness(video, box) {
  const W = 96, H = 96
  probe.width = W
  probe.height = H
  const ctx = probe.getContext('2d', { willReadFrequently: true })
  const vw = video.videoWidth, vh = video.videoHeight
  const [x0, y0, x1, y1] = box
  ctx.drawImage(video, x0 * vw, y0 * vh, (x1 - x0) * vw, (y1 - y0) * vh, 0, 0, W, H)
  const d = ctx.getImageData(0, 0, W, H).data
  const g = new Float32Array(W * H)
  for (let i = 0; i < W * H; i++) g[i] = d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11
  let sum = 0, sq = 0, n = 0
  for (let y = 1; y < H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const i = y * W + x
      const lap = 4 * g[i] - g[i - 1] - g[i + 1] - g[i - W] - g[i + W]
      sum += lap
      sq += lap * lap
      n++
    }
  }
  const mean = sum / n
  return sq / n - mean * mean
}

function grab(video) {
  const c = document.createElement('canvas')
  const scale = Math.min(1, 720 / video.videoWidth)
  c.width = Math.round(video.videoWidth * scale)
  c.height = Math.round(video.videoHeight * scale)
  c.getContext('2d').drawImage(video, 0, 0, c.width, c.height)
  return c
}

// Live face check, as in banking apps: turn left, turn right, then look straight.
// The photo is the sharpest still frame from the last step. Matching the face to the
// CNIC holder needs a backend service (e.g. NADRA) later.
export default function FaceCapture({ value, onChange, error }) {
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const loopRef = useRef(0)
  const landmarkerRef = useRef(null)
  const p = useRef({})
  const [state, setState] = useState(value ? 'done' : 'idle')
  const [step, setStep] = useState(-1) // -1 = getting the face into the circle
  const [hint, setHint] = useState('')
  const [fill, setFill] = useState(0) // 0..1 progress of the current step
  const [flash, setFlash] = useState(false)
  const [msg, setMsg] = useState('')

  const stop = () => {
    cancelAnimationFrame(loopRef.current)
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
  }
  useEffect(() => stop, [])

  useEffect(() => {
    if (state !== 'live') return
    const video = videoRef.current
    if (!video || !streamRef.current) return
    video.srcObject = streamRef.current
    const begin = () => run()
    video.onloadeddata = begin
    video.play().catch(() => {})
    if (video.readyState >= 2) begin()
    return () => { video.onloadeddata = null }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state])

  async function start() {
    setMsg('')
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
          video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        }),
      ])
      streamRef.current = stream
      landmarkerRef.current = landmarker
      p.current = { step: -1, since: 0, last: 0, prev: null, best: null, bestScore: -1, hint: '', fill: 0 }
      setStep(-1)
      setHint('')
      setFill(0)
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

  function run() {
    const video = videoRef.current
    const landmarker = landmarkerRef.current
    if (!video || !streamRef.current || !landmarker) return
    cancelAnimationFrame(loopRef.current)
    const tick = (now) => {
      if (!streamRef.current) return
      if (now - p.current.last >= DETECT_EVERY && video.readyState >= 2 && video.videoWidth) {
        p.current.last = now
        try {
          check(landmarker.detectForVideo(video, now), video, now)
        } catch {
          // skip a frame the model could not read
        }
      }
      loopRef.current = requestAnimationFrame(tick)
    }
    loopRef.current = requestAnimationFrame(tick)
  }

  // Only re-render when something on screen actually changes.
  function show(text, amount = 0) {
    const s = p.current
    const f = Math.round(amount * 20) / 20
    if (s.hint !== text) { s.hint = text; setHint(text) }
    if (s.fill !== f) { s.fill = f; setFill(f) }
  }

  function next(s) {
    s.step += 1
    s.since = 0
    setStep(s.step)
    show('', 0)
  }

  function check(result, video, now) {
    const s = p.current
    const faces = result.faceLandmarks || []
    const reset = (text) => { s.since = 0; show(text, 0) }

    if (faces.length === 0) return reset('Bring your face inside the circle')
    if (faces.length > 1) return reset('Only one person should be in view')

    const f = readFace(faces[0])
    if (f.size < 0.2) return reset('Move a little closer')
    if (f.size > 0.7) return reset('Move a little further back')

    const moved = s.prev ? Math.hypot(f.cx - s.prev.cx, f.cy - s.prev.cy) : 1
    s.prev = f

    // Step -1: face centred in the circle before the check starts.
    if (s.step === -1) {
      if (Math.abs(f.cx - 0.5) > 0.14 || Math.abs(f.cy - 0.5) > 0.16) return reset('Centre your face in the circle')
      if (!s.since) s.since = now
      show('Hold there…', 0)
      if (now - s.since > 500) next(s)
      return
    }

    const id = STEPS[s.step].id
    if (id === 'left' || id === 'right') {
      // How far the head has turned towards the asked side, 0..1.
      const turned = id === 'left' ? (f.ratio - 0.5) / (TURN - 0.5) : (0.5 - f.ratio) / (0.5 - (1 - TURN))
      if (turned < 1) {
        s.since = 0
        if (turned < -0.6) return show(id === 'left' ? 'Other way: turn to your left' : 'Other way: turn to your right', 0)
        return show(turned > 0.5 ? 'A little more…' : '', Math.max(0, turned) * 0.7)
      }
      if (!s.since) s.since = now
      const held = (now - s.since) / HOLD_MS[id]
      show('Good, hold…', 0.7 + Math.min(held, 1) * 0.3)
      if (held >= 1) next(s)
      return
    }

    // Last step: straight, centred and still. Keep the sharpest frame while holding.
    if (f.ratio < 0.42 || f.ratio > 0.58) return reset('Look straight at the camera')
    if (Math.abs(f.cx - 0.5) > 0.16 || Math.abs(f.cy - 0.5) > 0.18) return reset('Centre your face in the circle')
    if (moved > 0.012) return reset('Hold still…')
    if (!s.since) { s.since = now; s.best = null; s.bestScore = -1 }
    const score = sharpness(video, f.box)
    if (score > s.bestScore) { s.bestScore = score; s.best = grab(video) }
    const held = (now - s.since) / HOLD_MS.front
    show('Hold still…', Math.min(held, 1))
    if (held < 1) return

    const shot = s.best.toDataURL('image/jpeg', 0.9)
    stop()
    setFlash(true)
    setTimeout(() => setFlash(false), 350)
    setState('done')
    onChange(shot)
  }

  function retake() {
    onChange(null)
    start()
  }

  const cur = step >= 0 ? STEPS[step] : null
  const R = 47
  const C = 2 * Math.PI * R
  const total = step < 0 ? 0 : (step + fill) / STEPS.length
  const ringColour = cur && fill >= 0.7 ? '#4ADE80' : '#E3C98F'

  return (
    <div className="flex flex-col gap-3">
      <div className="relative mx-auto aspect-[3/4] w-full max-w-[300px] overflow-hidden rounded-2xl bg-[#0E1A2B] sm:aspect-[4/5]">
        {state === 'live' && (
          <>
            <video ref={videoRef} playsInline muted className="absolute inset-0 h-full w-full -scale-x-100 object-cover" />

            {/* Dark mask with a round window, like banking apps */}
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="relative aspect-square w-[78%]">
                <div className="absolute inset-0 rounded-full" style={{ boxShadow: '0 0 0 999px rgba(9,18,31,.78)' }} />
                <svg viewBox="0 0 100 100" className="absolute -inset-[6%] h-[112%] w-[112%] -rotate-90">
                  <circle cx="50" cy="50" r={R} fill="none" stroke="rgba(255,255,255,.18)" strokeWidth="2.2" />
                  <circle
                    cx="50" cy="50" r={R} fill="none" stroke={ringColour} strokeWidth="2.6" strokeLinecap="round"
                    strokeDasharray={C} strokeDashoffset={C * (1 - total)}
                    style={{ transition: 'stroke-dashoffset .25s ease-out, stroke .25s' }}
                  />
                </svg>

                {cur?.id === 'left' && (
                  <div className="fc-nudge-l absolute left-[3%] drop-shadow-[0_2px_4px_rgba(0,0,0,.8)] top-1/2 -translate-y-1/2 text-[#E3C98F]"><ArrowLeft size={30} strokeWidth={2.5} /></div>
                )}
                {cur?.id === 'right' && (
                  <div className="fc-nudge-r absolute right-[3%] drop-shadow-[0_2px_4px_rgba(0,0,0,.8)] top-1/2 -translate-y-1/2 text-[#E3C98F]"><ArrowRight size={30} strokeWidth={2.5} /></div>
                )}
              </div>
            </div>

            <div className="absolute inset-x-0 top-0 px-4 pt-4 text-center">
              {cur ? (
                <>
                  <div className="text-[11px] uppercase tracking-wider text-[#E3C98F]">Step {step + 1} of {STEPS.length}</div>
                  <div className="mt-0.5 text-base font-semibold text-white">{cur.title}</div>
                </>
              ) : (
                <div className="text-base font-semibold text-white">Position your face</div>
              )}
            </div>
            <div className="absolute inset-x-0 bottom-0 px-4 pb-4 text-center text-sm text-[#E3C98F]" aria-live="polite">
              {hint || cur?.sub || ' '}
            </div>
          </>
        )}

        {state === 'done' && value && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
            <div className="relative aspect-square w-[70%]">
              <img src={value} alt="Your captured face photo" className="h-full w-full rounded-full object-cover -scale-x-100 ring-4 ring-green-400/80" />
              <span className="absolute bottom-1 right-1 flex h-9 w-9 items-center justify-center rounded-full bg-green-500 text-white shadow-lg">
                <CheckCircle2 size={22} />
              </span>
            </div>
            <div className="text-sm font-medium text-white">Face verified</div>
          </div>
        )}
        {flash && <div className="fc-flash pointer-events-none absolute inset-0 bg-white" />}

        {(state === 'idle' || state === 'starting' || state === 'error') && (
          <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center text-[#E3C98F]">
            <ScanFace size={52} strokeWidth={1.2} />
            <p className="text-sm text-slate-300">
              {state === 'starting' ? 'Opening camera…' : 'Quick live check: turn left, turn right, then look straight. It takes about 5 seconds.'}
            </p>
            {state !== 'starting' && (
              <p className="text-xs text-slate-400">Use good light and remove sunglasses or a mask.</p>
            )}
          </div>
        )}
      </div>

      {msg && <p role="alert" className="text-center text-xs text-red-700">{msg}</p>}
      {error && !msg && <p role="alert" className="text-center text-xs text-red-700">{error}</p>}

      <div className="flex justify-center">
        {(state === 'idle' || state === 'error') && (
          <button type="button" onClick={start} className="flex h-10 items-center gap-2 rounded-lg bg-[#0E1A2B] px-5 text-sm text-white hover:opacity-90">
            <Camera size={16} /> {state === 'error' ? 'Try again' : 'Start face check'}
          </button>
        )}
        {state === 'done' && (
          <button type="button" onClick={retake} className="flex items-center gap-1.5 text-sm text-[#9C7A33] hover:underline">
            <RefreshCw size={14} /> Retake
          </button>
        )}
      </div>

      <style>{`
        @keyframes fc-l { 0%,100% { transform: translate(0,-50%); opacity:.5 } 50% { transform: translate(-8px,-50%); opacity:1 } }
        @keyframes fc-r { 0%,100% { transform: translate(0,-50%); opacity:.5 } 50% { transform: translate(8px,-50%); opacity:1 } }
        @keyframes fc-fl { from { opacity:.85 } to { opacity:0 } }
        .fc-nudge-l { animation: fc-l 1s ease-in-out infinite }
        .fc-nudge-r { animation: fc-r 1s ease-in-out infinite }
        .fc-flash { animation: fc-fl .35s ease-out forwards }
      `}</style>
    </div>
  )
}
