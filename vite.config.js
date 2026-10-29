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
  const proxy = {
    '/api/appointments': {
      target: appointmentServiceTarget,
      changeOrigin: true,
      secure: false,
    },
    '/api': {
      target: userServiceTarget,
      changeOrigin: true,
      secure: false,
    },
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
