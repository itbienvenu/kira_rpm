# Kira RPM Patient Mobile

On-device MediaPipe (native APK), Kinyarwanda coach, offline session queue. **No video upload.**

## Recommended: GitHub Actions APK

Local APK builds are heavy. Prefer CI:

1. Push the `mobile-app` branch (or main once merged)
2. GitHub → **Actions** → **Android APK Release** → **Run workflow**
3. Set `api_base_url` to your PC Wi‑Fi IP, e.g. `http://192.168.1.178:8000`
4. Download the APK from the created **Release** (or workflow Artifacts)

Tag pattern `mobile-v*` also triggers a build.

## Install APK on phone

1. Same Wi‑Fi as the PC running the API  
2. Backend: `uv run uvicorn app.main:app --host 0.0.0.0 --port 8000`  
3. Install the APK (allow unknown sources)  
4. Login: `patient@kira.rw` / `securepass1`

## Expo Go (limited)

Expo Go works for login/coach UI only — **not** real MediaPipe. Use the APK for pose AI.

```bash
cd mobile
npx expo start
```

## Privacy

Camera frames never leave the phone. Only landmarks/angles/reps sync to the API.
