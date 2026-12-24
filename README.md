# Text-to-Learn: AI-Powered Course Generator

Type a topic and get a structured course with modules, lessons, quizzes and videos.

**Live demo:** _add link_ | **Video:** _add link_

## Features
- Prompt to course (Gemini), lessons generated on first open and saved in MongoDB
- Objectives, key topics, reading searches, code, MCQs, YouTube videos
- Hinglish explanation with browser text-to-speech
- PDF download through the browser print dialog
- Optional Auth0 login

## Architecture
React (Vite) → Express REST API → MongoDB, Gemini, YouTube.
`server/`: config, models, routes, services, middlewares. `client/src/`: pages, components, utils.

## Run locally
Needs Node 20+ and MongoDB (local or Atlas).

    cd server && cp .env.example .env && npm install && npm run dev
    cd client && cp .env.example .env && npm install && npm run dev   # second terminal

Open http://localhost:5173. Without `GEMINI_API_KEY` the app runs in template mode.

## API
| Method | Route | Purpose |
|---|---|---|
| GET/POST | /api/courses | list / generate |
| GET | /api/courses/:id | syllabus |
| POST | /api/courses/:id/module/:m/lesson/:l | get or generate lesson |
| POST | /api/hinglish | translate |
| GET | /api/youtube?q= | video lookup |

## Deploy
- **Render:** root `server`, build `npm install`, start `npm start`, add variables from `.env.example`; set `CLIENT_URL` to the Vercel URL (no trailing slash).
- **Vercel:** root `client`, add the `VITE_` variables.
- **Auth0:** set all Auth0 variables on both sides (issuer like `https://tenant.auth0.com/`), and add your site URL to callback, logout and web origins. Enable this before going public, to protect your API quota.
