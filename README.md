# GrainPOV

A vintage/film camera companion app for Meta Ray-Ban smart glasses. Capture photos through your smart glasses and transform them into stunning vintage-styled photographs.

## Overview

GrainPOV connects to Meta Ray-Ban glasses via Bluetooth. When you tap your glasses to capture a photo, the image transfers to the companion phone app, gets processed through an AI style transfer pipeline, and returns 4-5 vintage-styled versions you can save, share, or post.

## Vintage Styles

| Style | Description |
|-------|-------------|
| **Disposable** | Heavy flash, slight overexposure, green/yellow tint, datestamp overlay, soft vignette, visible grain |
| **Polaroid** | White border frame, slightly desaturated warm tones, soft focus edges |
| **35mm Film** | Rich color saturation, natural film grain, subtle light leaks on edges |
| **70s Faded** | Heavy fade on blacks, orange and teal color shift, sun-bleached highlights, heavy warm grain |
| **B&W Classic** | High contrast black and white, heavy grain, deep blacks, crushed shadows |

## Project Structure

```
grainpov/
├── app/                          # React Native (Expo) app
│   ├── src/
│   │   ├── screens/              # App screens
│   │   │   ├── Onboarding.tsx    # 3-screen onboarding flow
│   │   │   ├── Home.tsx          # Camera feed + capture
│   │   │   ├── StyleSelection.tsx # Style picker + processing
│   │   │   ├── Gallery.tsx       # Photo gallery with filters
│   │   │   ├── Settings.tsx      # App settings
│   │   │   └── Paywall.tsx       # Pro subscription
│   │   ├── components/           # Reusable UI components
│   │   ├── services/             # API, Bluetooth, Storage, Purchases
│   │   ├── stores/               # Zustand state management
│   │   ├── utils/                # Constants, helpers
│   │   └── navigation/           # React Navigation setup
│   ├── App.tsx
│   └── package.json
├── backend/                      # Python FastAPI backend
│   ├── app/
│   │   ├── main.py               # FastAPI application
│   │   ├── routes/               # API endpoints
│   │   ├── services/             # Style transfer, overlays, storage
│   │   ├── models/               # Pydantic models
│   │   └── config.py             # App configuration
│   ├── styles/                   # Style configs (JSON) + overlay assets
│   ├── requirements.txt
│   └── Dockerfile
└── README.md
```

## Tech Stack

### Frontend
- **React Native** (Expo) with TypeScript
- **Zustand** for state management
- **React Navigation** (native stack + bottom tabs)
- **react-native-ble-plx** for Meta glasses Bluetooth connection
- **expo-camera** / **expo-image-picker** for photo capture
- **expo-media-library** for saving to camera roll
- **expo-sharing** for native share sheet

### Backend
- **Python FastAPI** server
- **Pillow** for local image processing (MVP)
- **Stable Diffusion / Replicate API** for AI style transfer (Phase 2)
- **JWT** authentication
- **S3 / Cloudflare R2** for cloud storage (Phase 2)

## Getting Started

### Frontend (React Native App)

```bash
cd app
npm install
npx expo start
```

Scan the QR code with Expo Go on your phone, or press `i` for iOS simulator / `a` for Android emulator.

### Backend (FastAPI Server)

```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload
```

The API will be available at `http://localhost:8000`. API docs at `http://localhost:8000/docs`.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login |
| POST | `/api/process-image` | Process single image with style |
| POST | `/api/process-image/batch` | Process image with multiple styles |
| GET | `/api/gallery` | Get user's gallery |
| GET | `/api/user/subscription` | Get subscription status |
| POST | `/api/user/subscription/verify` | Verify subscription receipt |

## Development Phases

### Phase 1 (MVP) — Current
- Project setup and navigation
- Home screen with manual camera capture (phone camera)
- Style selection with local filter processing (Pillow-based, no AI)
- Gallery with save/share
- 3-screen onboarding flow
- Dark UI theme with warm amber accent
- FastAPI backend with local image processing

### Phase 2
- AI backend with real style transfer (Replicate API / Stable Diffusion)
- Bluetooth Meta Ray-Ban glasses connection
- RevenueCat subscription integration
- Paywall with real payments
- Cloud storage (S3/R2) for processed images

### Phase 3
- New style packs (VHS, Kodachrome, Cinestill, etc.)
- Social sharing with GrainPOV watermark
- iOS home screen widget
- Apple Watch companion

## Design

- **Dark UI** (near-black `#0A0A0A` background)
- **Warm amber accent** (`#D4A574`)
- Subtle grain texture on app background
- Minimal chrome — images are the hero
- Smooth animations: grain shimmer during processing, slide transitions

## License

Proprietary. All rights reserved.
