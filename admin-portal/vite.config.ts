import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5174, // Run admin portal on a different port than main app (5173)
    strictPort: true, // Fail if port 5174 is in use
  },
});
