import { useEffect, useRef, useState } from 'react'
import { AlertCircle, Mic, MicOff, Video, VideoOff } from 'lucide-react'
import { cn } from '../../utils/cn'

function stopStream(stream) {
  stream?.getTracks().forEach((track) => track.stop())
}

function PreJoinLobby({
  displayName,
  initialAudioMuted = false,
  initialVideoMuted = false,
  onJoin,
}) {
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const audioContextRef = useRef(null)
  const analyserRef = useRef(null)
  const frameRef = useRef(0)
  const levelUpdateRef = useRef(0)
  const mutedRef = useRef({
    audio: initialAudioMuted,
    video: initialVideoMuted,
  })

  const [audioMuted, setAudioMuted] = useState(initialAudioMuted)
  const [videoMuted, setVideoMuted] = useState(initialVideoMuted)
  const [audioInputs, setAudioInputs] = useState([])
  const [videoInputs, setVideoInputs] = useState([])
  const [audioInputId, setAudioInputId] = useState('')
  const [videoInputId, setVideoInputId] = useState('')
  const [level, setLevel] = useState(0)
  const [error, setError] = useState(null)
  const [starting, setStarting] = useState(true)

  useEffect(() => {
    let cancelled = false
    let localStream = null

    const teardownMeter = () => {
      cancelAnimationFrame(frameRef.current)
      frameRef.current = 0
      audioContextRef.current?.close().catch(() => null)
      audioContextRef.current = null
      analyserRef.current = null
      setLevel(0)
    }

    const startMeter = (stream) => {
      try {
        const AudioContext = window.AudioContext ?? window.webkitAudioContext
        if (!AudioContext) return

        const context = new AudioContext()
        const source = context.createMediaStreamSource(stream)
        const analyser = context.createAnalyser()
        analyser.fftSize = 256
        source.connect(analyser)

        audioContextRef.current = context
        analyserRef.current = analyser

        const data = new Uint8Array(analyser.frequencyBinCount)

        const tick = (time) => {
          if (!analyserRef.current) return

          analyser.getByteTimeDomainData(data)
          let sum = 0
          for (let i = 0; i < data.length; i += 1) {
            const sample = (data[i] - 128) / 128
            sum += sample * sample
          }
          const rms = Math.sqrt(sum / data.length)

          if (time - levelUpdateRef.current > 120) {
            levelUpdateRef.current = time
            setLevel((previous) => {
              const next = Math.min(1, rms * 4)
              return Math.abs(previous - next) > 0.04 ? next : previous
            })
          }

          frameRef.current = requestAnimationFrame(tick)
        }

        frameRef.current = requestAnimationFrame(tick)
      } catch {
        teardownMeter()
      }
    }

    const start = async () => {
      setStarting(true)
      teardownMeter()
      stopStream(streamRef.current)
      streamRef.current = null

      try {
        const constraints = {
          audio: audioInputId ? { deviceId: { exact: audioInputId } } : true,
          video: videoInputId
            ? { deviceId: { exact: videoInputId } }
            : { facingMode: 'user' },
        }

        localStream = await navigator.mediaDevices.getUserMedia(constraints)

        if (cancelled) {
          stopStream(localStream)
          return
        }

        streamRef.current = localStream

        if (videoRef.current) {
          videoRef.current.srcObject = localStream
          await videoRef.current.play().catch(() => null)
        }

        localStream.getAudioTracks().forEach((track) => {
          track.enabled = !mutedRef.current.audio
        })
        localStream.getVideoTracks().forEach((track) => {
          track.enabled = !mutedRef.current.video
        })

        const devices = await navigator.mediaDevices.enumerateDevices()
        if (cancelled) return

        const nextAudioInputs = devices.filter(
          (device) => device.kind === 'audioinput',
        )
        const nextVideoInputs = devices.filter(
          (device) => device.kind === 'videoinput',
        )

        setAudioInputs(nextAudioInputs)
        setVideoInputs(nextVideoInputs)
        setAudioInputId((current) => current || nextAudioInputs[0]?.deviceId || '')
        setVideoInputId((current) => current || nextVideoInputs[0]?.deviceId || '')
        setError(null)
        startMeter(localStream)
      } catch (streamError) {
        if (cancelled) return

        if (
          streamError?.name === 'NotAllowedError' ||
          streamError?.name === 'PermissionDeniedError'
        ) {
          setError(
            'Camera and microphone access was blocked. You can still join — the call will ask for permission again.',
          )
        } else if (streamError?.name === 'NotFoundError') {
          setError(
            'No camera or microphone was found. You can still join without one.',
          )
        } else {
          setError('Camera and microphone could not be started.')
        }
      } finally {
        if (!cancelled) setStarting(false)
      }
    }

    start()

    return () => {
      cancelled = true
      teardownMeter()
      stopStream(streamRef.current)
      stopStream(localStream)
      streamRef.current = null
    }
  }, [audioInputId, videoInputId])

  useEffect(() => {
    mutedRef.current.audio = audioMuted
    streamRef.current?.getAudioTracks().forEach((track) => {
      track.enabled = !audioMuted
    })
  }, [audioMuted])

  useEffect(() => {
    mutedRef.current.video = videoMuted
    streamRef.current?.getVideoTracks().forEach((track) => {
      track.enabled = !videoMuted
    })
  }, [videoMuted])

  const handleJoin = () => {
    stopStream(streamRef.current)
    streamRef.current = null
    cancelAnimationFrame(frameRef.current)
    audioContextRef.current?.close().catch(() => null)

    onJoin({
      audioMuted,
      videoMuted,
      devices: {
        audioInputId: audioInputId || undefined,
        videoInputId: videoInputId || undefined,
      },
    })
  }

  return (
    <div className="flex h-full flex-col items-center justify-center gap-5 px-4 py-6">
      <div className="text-center">
        <p className="text-lg font-bold text-white">Ready to join?</p>
        <p className="mt-1 text-xs leading-5 text-slate-400">
          Check your camera and microphone before entering the consultation.
        </p>
      </div>

      <div className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-white/10 bg-slate-900">
        <video
          ref={videoRef}
          muted
          playsInline
          autoPlay
          className={cn(
            'aspect-video w-full scale-x-[-1] object-cover',
            videoMuted && 'opacity-0',
          )}
        />

        {videoMuted && (
          <div className="absolute inset-0 grid place-items-center bg-slate-900">
            <span className="grid h-16 w-16 place-items-center rounded-full bg-white/10">
              <VideoOff className="h-7 w-7 text-slate-300" />
            </span>
          </div>
        )}

        {(starting || error) && (
          <div className="absolute inset-0 grid place-items-center bg-slate-900/90 px-6 text-center">
            {starting ? (
              <p className="text-xs font-medium text-slate-400">
                Starting your devices...
              </p>
            ) : (
              <div className="flex flex-col items-center gap-2">
                <AlertCircle className="h-6 w-6 text-amber-400" />
                <p className="max-w-sm text-xs leading-5 text-slate-400">
                  {error}
                </p>
              </div>
            )}
          </div>
        )}

        <div className="absolute bottom-3 left-3 flex items-center gap-2">
          <span className="rounded-lg bg-black/50 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur">
            {displayName}
          </span>
        </div>

        {!error && !starting && (
          <div className="absolute bottom-3 right-3 flex items-center gap-2 rounded-lg bg-black/50 px-2.5 py-1.5 backdrop-blur">
            <span className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
              Mic
            </span>
            <span className="flex h-3 w-16 overflow-hidden rounded-full bg-white/10">
              <span
                className="h-full bg-emerald-400 transition-[width] duration-150"
                style={{
                  width: `${Math.round((audioMuted ? 0 : level) * 100)}%`,
                }}
              />
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => setAudioMuted((value) => !value)}
          aria-label={audioMuted ? 'Unmute microphone' : 'Mute microphone'}
          className={cn(
            'grid h-12 w-12 place-items-center rounded-full transition',
            audioMuted
              ? 'bg-rose-500/90 text-white hover:bg-rose-600'
              : 'bg-white/10 text-white hover:bg-white/20',
          )}
        >
          {audioMuted ? (
            <MicOff className="h-5 w-5" />
          ) : (
            <Mic className="h-5 w-5" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setVideoMuted((value) => !value)}
          aria-label={videoMuted ? 'Turn camera on' : 'Turn camera off'}
          className={cn(
            'grid h-12 w-12 place-items-center rounded-full transition',
            videoMuted
              ? 'bg-rose-500/90 text-white hover:bg-rose-600'
              : 'bg-white/10 text-white hover:bg-white/20',
          )}
        >
          {videoMuted ? (
            <VideoOff className="h-5 w-5" />
          ) : (
            <Video className="h-5 w-5" />
          )}
        </button>
      </div>

      {(videoInputs.length > 1 || audioInputs.length > 1) && (
        <div className="flex w-full max-w-xl flex-wrap justify-center gap-3">
          {videoInputs.length > 1 && (
            <label className="flex min-w-48 flex-col gap-1 text-[11px] font-semibold text-slate-400">
              Camera
              <select
                value={videoInputId}
                onChange={(event) => setVideoInputId(event.target.value)}
                className="rounded-lg border border-white/10 bg-slate-900 px-3 py-2 text-xs font-medium text-white outline-none focus:border-blue-500"
              >
                {videoInputs.map((device) => (
                  <option key={device.deviceId} value={device.deviceId}>
                    {device.label || 'Camera'}
                  </option>
                ))}
              </select>
            </label>
          )}

          {audioInputs.length > 1 && (
            <label className="flex min-w-48 flex-col gap-1 text-[11px] font-semibold text-slate-400">
              Microphone
              <select
                value={audioInputId}
                onChange={(event) => setAudioInputId(event.target.value)}
                className="rounded-lg border border-white/10 bg-slate-900 px-3 py-2 text-xs font-medium text-white outline-none focus:border-blue-500"
              >
                {audioInputs.map((device) => (
                  <option key={device.deviceId} value={device.deviceId}>
                    {device.label || 'Microphone'}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
      )}

      <button
        type="button"
        onClick={handleJoin}
        disabled={starting}
        className="inline-flex h-12 items-center gap-2 rounded-xl bg-blue-600 px-8 text-sm font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        Join now
      </button>
    </div>
  )
}

export default PreJoinLobby
