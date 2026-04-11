import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    return {
      base: './',  // ← CRITICAL FOR ELECTRON - Added this!
      server: {
        port: 5173,  // ← Changed from 3000 to 5173 (Vite default, expected by electron:dev script)
        host: '0.0.0.0',
        strictPort: true,  // ← Added this
      },
      plugins: [react()],
      define: {
        'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
        'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY)
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      },
      build: {  // ← Added build config
        outDir: 'dist',
        emptyOutDir: true,
      },
    };
});
/*

**Key changes:**
1. Added `base: './'` - Required for Electron
2. Changed port from `3000` to `5173` - Matches what electron:dev expects
3. Added `strictPort: true` - Prevents port conflicts
4. Added `build` config

---

## 📄 Now show me your ROOT `package.json`

Paste the contents of:
```
C:\Users\katak\Downloads\omniview-explorer\package.json
```
*/