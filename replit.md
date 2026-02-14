# PRISM - AI Copilot for Presence & Protection

## Overview
PRISM is an AI-powered personal agency platform that helps women and non-binary professionals navigate networking, workplace dynamics, and social interactions with confidence and safety. It combines presence intelligence (how you show up) with protection intelligence (how you stay safe).

**Tagline:** See Clearly. Read Accurately. Move Confidently.

## Tech Stack
- **Frontend:** React + Vite + TypeScript + TailwindCSS + Shadcn UI
- **Backend:** Express.js with session-based auth
- **AI:** MiniMax API (MiniMax-M2.5 model) for vision analysis and text generation
- **Auth:** BEM redirect-based authentication

## Project Structure
```
client/src/
  pages/
    landing.tsx       - Marketing landing page (/)
    login.tsx         - BEM login redirect (/login)
    dashboard.tsx     - Authenticated home (/dashboard)
    presence.tsx      - Presence AI module (/presence)
    protection.tsx    - Protection AI module (/protection)
  components/
    prism-logo.tsx    - Logo component
    theme-provider.tsx - Dark/light mode
    theme-toggle.tsx  - Theme toggle button
  lib/
    auth.ts           - Auth hooks
server/
  routes.ts           - API routes + auth
  minimax.ts          - MiniMax AI client
shared/
  schema.ts           - TypeScript types + Zod schemas
```

## API Routes
- `GET /api/auth/login` - Redirects to BEM auth
- `GET /api/auth/callback` - Handles BEM callback, creates session
- `GET /api/auth/me` - Check auth status
- `POST /api/auth/logout` - Destroy session
- `POST /api/analyze-presence` - Presence AI (auth required)
- `POST /api/detect-flags` - Red flag detection (auth required)
- `POST /api/generate-response` - Boundary response generation (auth required)

## Environment Variables
- `MINIMAX_API_KEY` - MiniMax API key (secret)
- `BEM_CLIENT_ID` - BEM auth client ID (secret)
- `SESSION_SECRET` - Session encryption key (secret)
- `MINIMAX_BASE_URL` - MiniMax API base URL
- `MINIMAX_VISION_MODEL` - Vision model name
- `MINIMAX_TEXT_MODEL` - Text model name
- `APP_URL` - Application URL for auth redirects

## Recent Changes
- 2026-02-14: Initial MVP build with all pages, auth flow, and AI integration
