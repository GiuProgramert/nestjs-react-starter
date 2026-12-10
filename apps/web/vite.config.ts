import { fileURLToPath } from 'node:url';
import { defaultClientConditions, defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// The .env file lives at the repo root, shared with the API.
const envDir = fileURLToPath(new URL('../..', import.meta.url));

export default defineConfig(({ mode }) => {
  // Empty prefix: load every variable, not just VITE_*. Only used here in the
  // config; the client still only sees VITE_* variables.
  const env = loadEnv(mode, envDir, '');
  const proxy = {
    '/api': {
      target: env.API_URL || 'http://localhost:3000',
      changeOrigin: true,
    },
  };

  return {
    plugins: [react()],
    envDir,
    // Use workspace packages' TypeScript source (their "@repo/source" export).
    resolve: { conditions: ['@repo/source', ...defaultClientConditions] },
    server: { port: 5173, proxy },
    preview: { proxy },
  };
});
