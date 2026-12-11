import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [react()],
    resolve: {
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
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
