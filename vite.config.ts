import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [react()],
    envPrefix: ['VITE_', 'ACCESSMONITOR_'],
    base: env.VITE_BASE_URL || '/',
    server: {
      port: 3000,
    },
    publicDir: 'public',
    build: {
      outDir: 'build',
    },
  };
});
