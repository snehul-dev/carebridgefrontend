import { useEffect, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardList,
  Loader2,
  PhoneOff,
  Stethoscope,
  Video,
  VideoOff,
} from 'lucide-react'
import Badge from '../../components/ui/Badge'
import CallControls from '../../components/video/CallControls'
import JitsiMeeting from '../../components/video/JitsiMeeting'
import PreJoinLobby from '../../components/video/PreJoinLobby'
import useErrorToast from '../../hooks/useErrorToast'
import { selectAuth } from '../../store/authSlice'
import {
  completeConsultation,
  fetchConsultationById,
  selectConsultations,
} from '../../store/consultationsSlice'
import {
  CONSULTATION_STATUS,
  CONSULTATION_TYPE,
  getConsultationStatusMeta,
} from '../../constants/consultation'
import { getRoleHome, ROLE_LABELS } from '../../utils/roles'

function ConsultationRoomPage() {
  const dispatch = useDispatch()
  const { consultationId } = useParams()
  const { user } = useSelector(selectAuth)
  const {
    selected,
    selectedStatus,
    selectedError,
    pendingActionId,
    actionError,
  } = useSelector(selectConsultations)

  useErrorToast(selectedError)
  useErrorToast(actionError)

  const apiRef = useRef(null)
  const [phase, setPhase] = useState('lobby')
  const [joined, setJoined] = useState(false)
  const [audioMuted, setAudioMuted] = useState(false)
  const [videoMuted, setVideoMuted] = useState(false)
  const [screenSharing, setScreenSharing] = useState(false)
  const [participantCount, setParticipantCount] = useState(0)
  const [joinOptions, setJoinOptions] = useState({
    audioMuted: false,
    videoMuted: false,
    devices: undefined,
  })
  const [callError, setCallError] = useState(null)
  const lastCallError = useRef(null)

  const isDoctor = user?.role === 'Doctor'
  const home = getRoleHome(user?.role)
  const statusMeta = getConsultationStatusMeta(selected?.status)
  const isCompleted = selected?.status === CONSULTATION_STATUS.COMPLETED
  const completing = pendingActionId === consultationId
  const hasLink = Boolean(selected?.meetingLink)
  const isOffline =
    selected?.consultationType === CONSULTATION_TYPE.IN_PERSON

  const displayName = (() => {
    const localPart = user?.email?.split('@')[0] || 'Guest'
    return isDoctor ? `Dr. ${localPart}` : localPart
  })()

  useEffect(() => {
    dispatch(fetchConsultationById(consultationId))
  }, [dispatch, consultationId])

  useEffect(() => {
    if (!selected || isCompleted) return undefined

    const timer = setInterval(() => {
      dispatch(fetchConsultationById(consultationId))
    }, 10000)

    return () => clearInterval(timer)
  }, [dispatch, consultationId, selected, isCompleted])

  const handleComplete = async () => {
    try {
      await dispatch(completeConsultation(consultationId)).unwrap()
    } catch {
      return null
    }
  }

  const handleJoin = (options) => {
    setJoinOptions(options)
    setAudioMuted(options.audioMuted)
    setVideoMuted(options.videoMuted)
    setPhase('call')
    setJoined(false)
    setParticipantCount(0)
    setCallError(null)
    lastCallError.current = null
  }

  const handleLeft = () => {
    setPhase('post')
    setJoined(false)
    setScreenSharing(false)
    setParticipantCount(0)
    apiRef.current = null
  }

  const handleToggleAudio = () => {
    if (!apiRef.current) return
    apiRef.current.executeCommand('toggleAudio')
    setAudioMuted((value) => !value)
  }

  const handleToggleVideo = () => {
    if (!apiRef.current) return
    apiRef.current.executeCommand('toggleVideo')
    setVideoMuted((value) => !value)
  }

  const handleToggleScreenShare = () => {
    if (!apiRef.current) return
    apiRef.current.executeCommand('toggleShareScreen')
    setScreenSharing((value) => !value)
  }

  const handleLeave = () => {
    apiRef.current?.executeCommand('hangup')
  }

  const handleParticipantCount = (value) => {
    setParticipantCount((previous) =>
      typeof value === 'function' ? value(previous) : value,
    )
  }

  const handleCallError = (message) => {
    if (lastCallError.current === message) return
    lastCallError.current = message
    setCallError(message)
    toast.error(message)
  }

  const handleRetryCall = () => {
    setCallError(null)
    lastCallError.current = null
    setJoined(false)
  }

  const handleRejoin = () => {
    setJoined(false)
    setParticipantCount(0)
    setPhase('lobby')
    setCallError(null)
    lastCallError.current = null
  }

  return (
    <div className="flex h-screen flex-col bg-slate-950">
      <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-white/10 bg-slate-900 px-4">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            to={home}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-slate-300 transition hover:bg-white/10 hover:text-white"
            aria-label="Leave and go back"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-white">
              {isOffline ? 'Offline consultation' : 'Online consultation'}
            </p>
            <p className="truncate text-[11px] text-slate-400">
              {ROLE_LABELS[user?.role] ?? 'CareBridge'} ·{' '}
              {selected?.id ? `#${selected.id.slice(0, 8)}` : 'loading...'}
            </p>
          </div>
          {selected && (
            <Badge
              tone="neutral"
              className={`hidden ring-1 sm:inline-flex ${statusMeta.className}`}
            >
              {statusMeta.label}
            </Badge>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {isDoctor && selected && !isCompleted && (
            <button
              type="button"
              onClick={handleComplete}
              disabled={completing}
              className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
            >
              {completing ? 'Completing...' : 'Complete consultation'}
            </button>
          )}
          <Link
            to={home}
            className="rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white"
          >
            Leave
          </Link>
        </div>
      </header>

      <main className="relative min-h-0 flex-1">
        {selectedStatus === 'loading' && !selected && (
          <div className="flex h-full flex-col items-center justify-center gap-3 text-slate-400">
            <Loader2 className="h-7 w-7 animate-spin text-blue-500" />
            <p className="text-sm font-medium">Connecting to consultation...</p>
          </div>
        )}

        {selectedStatus === 'failed' && !selected && (
          <div className="flex h-full flex-col items-center justify-center gap-4 px-6 text-center">
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-white/10">
              <VideoOff className="h-7 w-7 text-rose-400" />
            </span>
            <div>
              <p className="text-sm font-bold text-white">
                Unable to open this consultation
              </p>
              <p className="mt-1 max-w-sm text-xs leading-5 text-slate-400">
                {selectedError ||
                  'The consultation could not be loaded. Please try again.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => dispatch(fetchConsultationById(consultationId))}
              className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
            >
              Try again
            </button>
          </div>
        )}

        {selected && isCompleted && (
          <div className="flex h-full flex-col items-center justify-center gap-4 px-6 text-center">
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-emerald-500/15">
              <CheckCircle2 className="h-7 w-7 text-emerald-400" />
            </span>
            <div>
              <p className="text-sm font-bold text-white">
                Consultation completed
              </p>
              <p className="mt-1 text-xs leading-5 text-slate-400">
                {isDoctor
                  ? 'This session has been marked as completed. Write the prescription or order lab tests from your appointments page.'
                  : 'This session has been marked as completed.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
              {isDoctor && (
                <Link
                  to="/doctor/appointments"
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
                >
                  <ClipboardList className="h-4 w-4" /> Go to appointments
                </Link>
              )}
              <Link
                to={home}
                className="rounded-lg bg-white/10 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
              >
                Back to dashboard
              </Link>
            </div>
          </div>
        )}

        {selected && !isCompleted && isOffline && (
          <div className="flex h-full flex-col items-center justify-center gap-4 px-6 text-center">
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-violet-500/15">
              <Stethoscope className="h-7 w-7 text-violet-400" />
            </span>
            <div>
              <p className="text-sm font-bold text-white">
                In-person consultation
              </p>
              <p className="mt-1 max-w-sm text-xs leading-5 text-slate-400">
                {isDoctor
                  ? 'Provide offline treatment to the patient, then complete the consultation. You can write the prescription and order lab tests from your appointments page.'
                  : 'The doctor is seeing you in person. This page will update when the consultation is completed.'}
              </p>
            </div>
            {isDoctor && (
              <button
                type="button"
                onClick={handleComplete}
                disabled={completing}
                className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
              >
                {completing ? 'Completing...' : 'Complete consultation'}
              </button>
            )}
            {!isDoctor && (
              <button
                type="button"
                onClick={() => dispatch(fetchConsultationById(consultationId))}
                className="rounded-lg bg-white/10 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
              >
                Refresh status
              </button>
            )}
          </div>
        )}

        {selected && !isCompleted && !isOffline && !hasLink && (
          <div className="flex h-full flex-col items-center justify-center gap-4 px-6 text-center">
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-white/10">
              <Video className="h-7 w-7 text-blue-400" />
            </span>
            <div>
              <p className="text-sm font-bold text-white">
                {isDoctor
                  ? 'The video room has not been started'
                  : 'Waiting for the doctor to start the video room'}
              </p>
              <p className="mt-1 max-w-sm text-xs leading-5 text-slate-400">
                {isDoctor
                  ? 'Start the consultation from your appointments page to generate the meeting link.'
                  : 'This page checks automatically — you will be able to join as soon as the room is ready.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => dispatch(fetchConsultationById(consultationId))}
              className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
            >
              Refresh now
            </button>
          </div>
        )}

        {selected && !isCompleted && hasLink && phase === 'lobby' && (
          <PreJoinLobby
            displayName={displayName}
            initialAudioMuted={audioMuted}
            initialVideoMuted={videoMuted}
            onJoin={handleJoin}
          />
        )}

        {selected &&
          !isCompleted &&
          hasLink &&
          phase === 'call' &&
          !callError && (
          <div className="relative h-full w-full">
            <JitsiMeeting
              key={selected.meetingLink}
              meetingLink={selected.meetingLink}
              displayName={displayName}
              startAudioMuted={joinOptions.audioMuted}
              startVideoMuted={joinOptions.videoMuted}
              devices={joinOptions.devices}
              apiRef={apiRef}
              onAudioMuteChange={setAudioMuted}
              onVideoMuteChange={setVideoMuted}
              onScreenShareChange={setScreenSharing}
              onParticipantCountChange={handleParticipantCount}
              onJoined={() => setJoined(true)}
              onLeft={handleLeft}
              onError={handleCallError}
            />

            {!joined && (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-slate-950/80 text-slate-400">
                <Loader2 className="h-7 w-7 animate-spin text-blue-500" />
                <p className="text-sm font-medium">Joining the call...</p>
              </div>
            )}

            <CallControls
              audioMuted={audioMuted}
              videoMuted={videoMuted}
              screenSharing={screenSharing}
              participantCount={participantCount}
              enabled={joined}
              isDoctor={isDoctor}
              completing={completing}
              canComplete={!isCompleted}
              onToggleAudio={handleToggleAudio}
              onToggleVideo={handleToggleVideo}
              onToggleScreenShare={handleToggleScreenShare}
              onLeave={handleLeave}
              onComplete={handleComplete}
            />
          </div>
        )}

        {selected &&
          !isCompleted &&
          hasLink &&
          phase === 'call' &&
          callError && (
            <div className="flex h-full flex-col items-center justify-center gap-4 px-6 text-center">
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-white/10">
                <VideoOff className="h-7 w-7 text-rose-400" />
              </span>
              <div>
                <p className="text-sm font-bold text-white">
                  The video call could not start
                </p>
                <p className="mt-1 max-w-sm text-xs leading-5 text-slate-400">
                  {callError}
                </p>
              </div>
              <button
                type="button"
                onClick={handleRetryCall}
                className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
              >
                Try again
              </button>
            </div>
        )}

        {selected && !isCompleted && hasLink && phase === 'post' && (
          <div className="flex h-full flex-col items-center justify-center gap-4 px-6 text-center">
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-white/10">
              <PhoneOff className="h-7 w-7 text-slate-300" />
            </span>
            <div>
              <p className="text-sm font-bold text-white">You left the call</p>
              <p className="mt-1 max-w-sm text-xs leading-5 text-slate-400">
                {isDoctor
                  ? 'You can rejoin the room, or mark the consultation as completed.'
                  : 'You can rejoin the room if the consultation is still in progress.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={handleRejoin}
                className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
              >
                Rejoin
              </button>
              {isDoctor && (
                <button
                  type="button"
                  onClick={handleComplete}
                  disabled={completing}
                  className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                >
                  {completing ? 'Completing...' : 'Complete consultation'}
                </button>
              )}
              <Link
                to={home}
                className="rounded-lg px-4 py-2 text-xs font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white"
              >
                Back to dashboard
              </Link>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

export default ConsultationRoomPage
