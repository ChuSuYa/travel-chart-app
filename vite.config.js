import { defineConfig } from 'vite'
import uni from '@dcloudio/vite-plugin-uni'

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  return {
    plugins: [uni()],
    css: {
      preprocessorOptions: {
        scss: {
          additionalData: '@import "uview-plus/theme.scss";'
        }
      }
    },
    server: {
      port: 5173,
      host: '0.0.0.0',
      proxy: {}
    }
  }
})
