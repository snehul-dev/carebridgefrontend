import { useEffect, useRef } from 'react'
import { loadJitsiExternalApi, parseMeetingLink } from '../../utils/jitsi'

function JitsiMeeting({
  meetingLink,
  displayName,
  startAudioMuted = false,
  startVideoMuted = false,
  devices,
  onAudioMuteChange,
  onVideoMuteChange,
  onScreenShareChange,
  onParticipantCountChange,
  onJoined,
  onLeft,
  onError,
  apiRef,
}) {
  const containerRef = useRef(null)
  const latest = useRef({})

  useEffect(() => {
    latest.current = {
      displayName,
      startAudioMuted,
      startVideoMuted,
      devices,
      onAudioMuteChange,
      onVideoMuteChange,
      onScreenShareChange,
      onParticipantCountChange,
      onJoined,
      onLeft,
      onError,
      apiRef,
    }
  })

  useEffect(() => {
    let disposed = false
    let api = null

    const parsed = parseMeetingLink(meetingLink)
    if (!parsed) {
      latest.current.onError?.(
        'This video room link is not valid. Please try again later.',
      )
      return undefined
    }

    loadJitsiExternalApi()
      .then((JitsiMeetExternalAPI) => {
        if (disposed || !containerRef.current) return

        const {
          displayName: name,
          startAudioMuted: audioMuted,
          startVideoMuted: videoMuted,
          devices: selectedDevices,
          apiRef: ref,
        } = latest.current

        api = new JitsiMeetExternalAPI(parsed.domain, {
          roomName: parsed.roomName,
          parentNode: containerRef.current,
          width: '100%',
          height: '100%',
          userInfo: name ? { displayName: name } : undefined,
          devices: selectedDevices,
          configOverwrite: {
            prejoinPageEnabled: false,
            prejoinConfig: { enabled: false },
            disableDeepLinking: true,
            enableWelcomePage: false,
            toolbarButtons: [],
            startWithAudioMuted: Boolean(audioMuted),
            startWithVideoMuted: Boolean(videoMuted),
          },
          interfaceConfigOverwrite: {
            SHOW_JITSI_WATERMARK: false,
            SHOW_JITSI_WATERMARK2: false,
          },
        })

        ref.current = api

        api.addListener('audioMuteStatusChanged', (event) => {
          latest.current.onAudioMuteChange?.(Boolean(event?.muted))
        })
        api.addListener('videoMuteStatusChanged', (event) => {
          latest.current.onVideoMuteChange?.(Boolean(event?.muted))
        })
        api.addListener('screenSharingStatusChanged', (event) => {
          latest.current.onScreenShareChange?.(Boolean(event?.on))
        })
        api.addListener('videoConferenceJoined', () => {
          latest.current.onParticipantCountChange?.(1)
          latest.current.onJoined?.()
        })
        api.addListener('participantJoined', () => {
          latest.current.onParticipantCountChange?.((previous) => previous + 1)
        })
        api.addListener('participantLeft', () => {
          latest.current.onParticipantCountChange?.((previous) =>
            Math.max(1, previous - 1),
          )
        })
        api.addListener('readyToClose', () => {
          latest.current.onLeft?.()
        })
      })
      .catch(() => {
        if (!disposed) {
          latest.current.onError?.(
            'Unable to start the video call. Please check your connection and try again.',
          )
        }
      })

    return () => {
      disposed = true
      if (api) {
        latest.current.apiRef.current = null
        api.dispose()
        api = null
      }
    }
  }, [meetingLink])

  return <div ref={containerRef} className="h-full w-full" />
}

export default JitsiMeeting
