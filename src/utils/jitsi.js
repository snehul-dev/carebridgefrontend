const JITSI_SCRIPT_SRC = 'https://meet.jit.si/external_api.js'

let scriptPromise = null

export function loadJitsiExternalApi() {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Video calls are not available here.'))
  }

  if (window.JitsiMeetExternalAPI) {
    return Promise.resolve(window.JitsiMeetExternalAPI)
  }

  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const existing = document.querySelector(
        `script[src="${JITSI_SCRIPT_SRC}"]`,
      )

      const script = existing ?? document.createElement('script')
      script.src = JITSI_SCRIPT_SRC
      script.async = true

      script.onload = () => {
        if (window.JitsiMeetExternalAPI) {
          resolve(window.JitsiMeetExternalAPI)
        } else {
          scriptPromise = null
          reject(new Error('The video call engine failed to initialize.'))
        }
      }

      script.onerror = () => {
        scriptPromise = null
        reject(new Error('Unable to load the video call engine.'))
      }

      if (!existing) {
        document.head.appendChild(script)
      }
    })
  }

  return scriptPromise
}

export function parseMeetingLink(link) {
  if (!link) return null

  try {
    const url = new URL(link)
    const roomName = decodeURIComponent(url.pathname.replace(/^\/+/, ''))

    if (!url.host || !roomName) return null

    return { domain: url.host, roomName }
  } catch {
    return null
  }
}
