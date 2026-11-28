import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '')

  // Single backend entry point: YARP API Gateway
  const gatewayTarget =
    env.VITE_API_PROXY_TARGET || 'http://localhost:8090'

  const backendUnreachable = (target) => (proxy) => {
    proxy.on('error', (_err, _req, res) => {
      if (
        res &&
        typeof res.writeHead === 'function' &&
        !res.headersSent &&
        !res.writableEnded
      ) {
        res
          .writeHead(502, {
            'Content-Type': 'application/json',
          })
          .end(
            JSON.stringify({
              isSuccess: false,
              statusCode: 502,
              data: null,
              message: `Unable to reach API Gateway at ${target}.`,
              errors: [],
            }),
          )
      }
    })
  }

  const gatewayProxy = {
    target: gatewayTarget,
    changeOrigin: true,
    secure: false,
    configure: backendUnreachable(gatewayTarget),
  }

  return {
    plugins: [react(), tailwindcss()],

    server: {
      proxy: {
        '/api': gatewayProxy,
      },
    },

    preview: {
      proxy: {
        '/api': gatewayProxy,
      },
    },
  }
})