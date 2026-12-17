import { useEffect, useRef, useState } from 'react'
import { Camera, RefreshCw, CheckCircle2, ScanFace } from 'lucide-react'

const PROMPTS = [
  'Look straight at the camera',
  'Turn your head slightly to the left',
  'Turn your head slightly to the right',
]

// Takes a small grey copy of a video frame so two frames can be compared.
function sample(video) {
  const c = document.createElement('canvas')
  c.width = 32
  c.height = 24
  const ctx = c.getContext('2d', { willReadFrequently: true })
  ctx.drawImage(video, 0, 0, 32, 24)
  const d = ctx.getImageData(0, 0, 32, 24).data
  const grey = new Array(32 * 24)
  for (let i = 0; i < grey.length; i++) grey[i] = (d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2]) / 3
  return grey
}

const average = (a) => a.reduce((s, v) => s + v, 0) / a.length
const difference = (a, b) => average(a.map((v, i) => Math.abs(v - b[i])))

function photo(video) {
  const c = document.createElement('canvas')
  const scale = Math.min(1, 480 / video.videoWidth)
  c.width = Math.round(video.videoWidth * scale)
  c.height = Math.round(video.videoHeight * scale)
  c.getContext('2d').drawImage(video, 0, 0, c.width, c.height)
  return c.toDataURL('image/jpeg', 0.7)
}

// Live selfie with a simple liveness check: the person turns their head,
// and the frames must differ, so a printed photo held still won't pass.
// Matching the face against the CNIC record needs a backend service (e.g. NADRA).
export default function FaceCapture({ value, onChange, error }) {
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const framesRef = useRef([])
  const firstPhoto = useRef(null)
  const [state, setState] = useState(value ? 'done' : 'idle')
  const [step, setStep] = useState(0)
  const [msg, setMsg] = useState('')

  const stop = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
  }
  useEffect(() => stop, [])

  useEffect(() => {
    if (state === 'live' && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current
      videoRef.current.play().catch(() => {})
    }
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
      streamRef.current = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      })
      framesRef.current = []
      firstPhoto.current = null
      setStep(0)
      setState('live')
    } catch {
      setState('error')
      setMsg('Camera access was blocked. Allow the camera in your browser and try again.')
    }
  }

  function capture() {
    const v = videoRef.current
    if (!v || !v.videoWidth) return
    const grey = sample(v)
    if (step === 0) {
      if (average(grey) < 35) {
        setMsg('It is too dark. Move to a brighter place and try again.')
        return
      }
      firstPhoto.current = photo(v)
    }
    framesRef.current.push(grey)
    setMsg('')
    if (step < PROMPTS.length - 1) {
      setStep(step + 1)
      return
    }
    const [a, b, c] = framesRef.current
    const moved = difference(a, b) > 5 && difference(a, c) > 5
    stop()
    if (!moved) {
      setState('error')
      setMsg("We couldn't detect your head turning. Try again and follow each instruction.")
      return
    }
    setState('done')
    onChange(firstPhoto.current)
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
              <div className="h-[72%] w-[48%] rounded-[50%] border-2 border-dashed border-[#E3C98F]/90" />
            </div>
            <div className="absolute inset-x-0 bottom-0 bg-[#0E1A2B]/80 px-3 py-2 text-center text-sm text-white">
              Step {step + 1} of {PROMPTS.length}: {PROMPTS[step]}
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
              {state === 'starting' ? 'Opening camera…' : 'We need a live photo of your face to confirm it is really you.'}
            </p>
          </div>
        )}
      </div>

      {msg && <p role="alert" className="text-center text-xs text-red-700">{msg}</p>}
      {error && !msg && <p role="alert" className="text-center text-xs text-red-700">{error}</p>}

      <div className="flex justify-center">
        {(state === 'idle' || state === 'error') && (
          <button type="button" onClick={start} className="flex h-10 items-center gap-2 rounded-lg border border-[#0E1A2B] px-4 text-sm text-[#0E1A2B] hover:bg-[#0E1A2B] hover:text-white">
            <Camera size={16} /> {state === 'error' ? 'Try again' : 'Start camera'}
          </button>
        )}
        {state === 'live' && (
          <button type="button" onClick={capture} className="flex h-10 items-center gap-2 rounded-lg bg-[#0E1A2B] px-5 text-sm text-white hover:bg-[#1B2D47]">
            <Camera size={16} className="text-[#E3C98F]" /> Capture
          </button>
        )}
        {state === 'done' && (
          <div className="flex items-center gap-4 text-sm">
            <span className="flex items-center gap-1.5 text-green-700"><CheckCircle2 size={17} /> Face captured</span>
            <button type="button" onClick={retake} className="flex items-center gap-1.5 text-[#9C7A33] hover:underline">
              <RefreshCw size={14} /> Retake
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
