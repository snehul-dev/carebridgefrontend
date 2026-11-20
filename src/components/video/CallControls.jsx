import {
  Mic,
  MicOff,
  Monitor,
  PhoneOff,
  Users,
  Video,
  VideoOff,
} from 'lucide-react'
import { cn } from '../../utils/cn'

const ON =
  'bg-white/15 text-white hover:bg-white/25'
const OFF =
  'bg-rose-500/90 text-white hover:bg-rose-600'
const SHARING =
  'bg-blue-600 text-white hover:bg-blue-700'

function ControlButton({ label, className, children, ...props }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        'grid h-11 w-11 place-items-center rounded-full transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}

function CallControls({
  audioMuted,
  videoMuted,
  screenSharing,
  participantCount,
  enabled,
  isDoctor,
  completing,
  canComplete,
  onToggleAudio,
  onToggleVideo,
  onToggleScreenShare,
  onLeave,
  onComplete,
}) {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex justify-center px-3 pb-4">
      <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-white/10 bg-slate-900/90 px-3 py-2 shadow-2xl backdrop-blur">
        <ControlButton
          label={audioMuted ? 'Unmute microphone' : 'Mute microphone'}
          className={audioMuted ? OFF : ON}
          disabled={!enabled}
          onClick={onToggleAudio}
        >
          {audioMuted ? (
            <MicOff className="h-5 w-5" />
          ) : (
            <Mic className="h-5 w-5" />
          )}
        </ControlButton>

        <ControlButton
          label={videoMuted ? 'Turn camera on' : 'Turn camera off'}
          className={videoMuted ? OFF : ON}
          disabled={!enabled}
          onClick={onToggleVideo}
        >
          {videoMuted ? (
            <VideoOff className="h-5 w-5" />
          ) : (
            <Video className="h-5 w-5" />
          )}
        </ControlButton>

        <ControlButton
          label={screenSharing ? 'Stop sharing screen' : 'Share screen'}
          className={screenSharing ? SHARING : ON}
          disabled={!enabled}
          onClick={onToggleScreenShare}
        >
          <Monitor className="h-5 w-5" />
        </ControlButton>

        <span className="mx-1 inline-flex h-9 items-center gap-1.5 rounded-full bg-white/10 px-3 text-xs font-bold text-slate-200">
          <Users className="h-4 w-4 text-slate-400" />
          {participantCount}
        </span>

        {isDoctor && canComplete && (
          <button
            type="button"
            onClick={onComplete}
            disabled={completing}
            className="inline-flex h-10 items-center gap-1.5 rounded-full bg-emerald-600 px-4 text-xs font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50"
          >
            {completing ? 'Completing...' : 'Complete'}
          </button>
        )}

        <button
          type="button"
          aria-label="Leave call"
          title="Leave call"
          disabled={!enabled}
          onClick={onLeave}
          className="inline-flex h-11 items-center gap-2 rounded-full bg-rose-600 px-4 text-white transition hover:bg-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <PhoneOff className="h-5 w-5" />
          <span className="text-xs font-bold">Leave</span>
        </button>
      </div>
    </div>
  )
}

export default CallControls
