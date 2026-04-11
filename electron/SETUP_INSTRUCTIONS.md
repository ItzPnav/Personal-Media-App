# 🚀 Electron Setup Instructions

## Files Created for You

I've created all the Electron files you need. Here's what to do:

---

## 📦 Step 1: Install Dependencies

Run these commands in your project root:

```bash
npm install --save-dev electron electron-builder concurrently wait-on cross-env
npm install electron-store
```

---

## 📁 Step 2: Copy Files to Your Project

### 2.1 Create `electron` folder in your project root

In your project (`c:\Users\katak\Downloads\omniview-explorer`), create a folder called `electron`

### 2.2 Copy these files:

1. **Copy `electron/main.ts`** → `your-project/electron/main.ts`
2. **Copy `electron/preload.ts`** → `your-project/electron/preload.ts`
3. **Copy `electron/tsconfig.json`** → `your-project/electron/tsconfig.json`
4. **Copy `electron.d.ts`** → `your-project/electron.d.ts` (in root, next to App.tsx)

### 2.3 Update existing files:

#### Update `package.json`:
- Open your current `package.json`
- **ADD** the new scripts section from `package.json.new`
- **ADD** the new build section from `package.json.new`
- Keep your existing dependencies and add the new ones

#### Update `vite.config.ts`:
- Open your current `vite.config.ts`
- Change `base: './'` (this is CRITICAL)
- Update the rest to match `vite.config.ts.new`

---

## 🔧 Step 3: Update Your tsconfig.json (Root)

Open your root `tsconfig.json` and make sure it includes:

```json
{
  "compilerOptions": {
    // ... your existing settings ...
    "types": ["vite/client"]
  },
  "include": ["**/*.ts", "**/*.tsx", "electron.d.ts"],
  "exclude": ["node_modules", "dist", "dist-electron"]
}
```

---

## ✅ Step 4: Test It!

Run the development mode:

```bash
npm run electron:dev
```

This should:
1. Start Vite dev server
2. Open an Electron window with your app
3. Show DevTools

---

## 🎯 Step 5: Build for Production

When you're ready to create a distributable:

```bash
# Build for your current platform
npm run dist

# Or build for specific platforms
npm run dist:win   # Windows .exe
npm run dist:mac   # macOS .dmg
npm run dist:linux # Linux AppImage
```

---

## 🐛 Troubleshooting

### "Cannot find module 'electron'"
→ Run: `npm install` again

### Blank screen in Electron
→ Check that `vite.config.ts` has `base: './'`

### TypeScript errors about `window.electronAPI`
→ Make sure `electron.d.ts` is in your root folder

### Port 5173 already in use
→ Kill any running Vite processes or change port in `vite.config.ts`

---

## 📝 Next Steps

1. Install dependencies ✅
2. Copy all files ✅
3. Update package.json and vite.config.ts ✅
4. Test with `npm run electron:dev` ✅
5. Replace mock data with real Electron API calls
6. Build and distribute! ✅

---

## 🆘 Need Help?

If you get stuck, let me know:
- What command you ran
- The error message
- Which step you're on

Good luck! 🎉
