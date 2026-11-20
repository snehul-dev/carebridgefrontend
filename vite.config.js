import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '')
  const userServiceTarget =
    env.VITE_API_PROXY_TARGET || 'https://localhost:7068'
  const appointmentServiceTarget =
    env.VITE_APPOINTMENT_PROXY_TARGET || 'https://localhost:7215'
  const careBridgeServiceTarget =
    env.VITE_CAREBRIDGE_PROXY_TARGET || 'https://localhost:7093'
  const backendUnreachable = (target) => (proxy) => {
    proxy.on('error', (_err, _req, res) => {
      if (
        res &&
        typeof res.writeHead === 'function' &&
        !res.headersSent &&
        !res.writableEnded
      ) {
        res
          .writeHead(502, { 'Content-Type': 'application/json' })
          .end(
            JSON.stringify({
              isSuccess: false,
              statusCode: 502,
              data: null,
              message: `Unable to reach the backend service at ${target}. Please make sure it is running and try again.`,
              errors: [],
            }),
          )
      }
    })
  }

  const serviceProxy = (target) => ({
    target,
    changeOrigin: true,
    secure: false,
    configure: backendUnreachable(target),
  })

  const proxy = {
    '/api/appointments': serviceProxy(appointmentServiceTarget),
    '/api/admin': serviceProxy(careBridgeServiceTarget),
    '/api/lab-orders': serviceProxy(careBridgeServiceTarget),
    '/api/lab-results': serviceProxy(careBridgeServiceTarget),
    '/api/Consultation': serviceProxy(careBridgeServiceTarget),
    '/api/Prescriptions': serviceProxy(careBridgeServiceTarget),
    '/api/MedicalRecords': serviceProxy(careBridgeServiceTarget),
    '/api/Doctors/availability': serviceProxy(appointmentServiceTarget),
    '/api/doctors/unavailable': serviceProxy(appointmentServiceTarget),
    '/api': serviceProxy(userServiceTarget),
  }

  return {
    plugins: [react(), tailwindcss()],
    server: {
      proxy,
    },
    preview: {
      proxy,
    },
  }
})
