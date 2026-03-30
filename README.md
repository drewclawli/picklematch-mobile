# PickleMatch Mobile App

Native iOS + Android app for PickleMatch — pickleball round robin organizer with live scoring and leaderboards.

## Tech Stack
- **Framework:** React Native (Expo managed workflow)
- **UI:** React Native Paper + custom components (match the web app's premium dark design)
- **Backend:** Supabase (same project as web app: qdzrsunlnodrwlakglhm)
- **Auth:** Supabase anonymous auth (same as web)
- **Navigation:** React Navigation 6
- **State:** Same game logic, scheduler, and court-status modules as web app

## Source
Migrated from the web app at:
- `/Users/drewclaw/.openclaw/workspace/picklematch/src/` (React + Vite + Tailwind)
- Core logic to reuse: `scheduler.ts`, `court-status.ts`, `player-identity.ts`, `validation.ts`

## Discord
- Channel: #picklematch-mobile (id: 1488318225644261477)
- Guild: 1481792438006972427

## Agent Config
- Primary agent: "builder" (GPT-5.4)
- Support agents: "designer", "auditor"
