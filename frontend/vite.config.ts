import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react'; 

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'https://api.intranet.escuelasdelcarino.cl',
        changeOrigin: true,
        secure: true,
        headers: {
          Origin: 'https://intranet.escuelasdelcarino.cl',
        },
      },
    },
  },
});