# ASD-Assistant

**ASD-Assistant** is a Next.js and Firebase Genkit web application designed to help children (under age 14) recognize emotions from uploaded photos and engage in calming, creative, and cognitive activities tailored to how they feel.

---

## Table of Contents

- [Features](#features)
- [System Architecture](#system-architecture)
- [Emotion-to-Activity Routing](#emotion-to-activity-routing)
- [Screenshots](#screenshots)
- [Project Structure](#project-structure)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)

---

## Features

- **AI Emotion & Age Analysis (`/`)**: Upload a photo (`PNG`, `JPG`, `WEBP`) to estimate age, predict emotion (`happy`, `sad`, `angry`, or `fear`), display a confidence score, and surface recommended activities. Includes a child-age guardrail (`age <= 14`).
- **Drawing Space (`/drawing`)**: High-DPI HTML5 `<canvas>` with freehand brush, flood-fill paint bucket, eraser, 7-color palette, adjustable stroke width (`1–50`), clear action, and PNG download.
- **Guided Breathing (`/breathing`)**: Animated 16-second breathing pacer (`4s Inhale` → `4s Hold` → `6s Exhale` → `2s Wait`) with Start/Pause and Reset controls.
- **Image Puzzle (`/puzzle`)**: Solvable 3×3 tile-swap image puzzle using local square cartoon artwork (`puzzle-sun.jpg`, `puzzle-robot.jpg`, `puzzle-monster.jpg`) with a side-by-side hint image.
- **Missing Letter Game (`/missing-letter`)**: Hint-guided word-completion activity (`SUN`, `CAT`, `DOG`, `RUN`, `JOY`, `HUG`, `SKY`, `CAR`, `HAT`, `CUP`) with a single blank, `Check Answer`, `Reveal Answer`, and `Next` controls.
- **Tic-Tac-Toe (`/tic-tac-toe`)**: 3×3 board against a rule-based computer opponent (win, block, center, corner, fallback).
- **Memory Game (`/memory-game`)**: 12-card (6 animal word pairs) 3D flip grid with move tracking and match validation.
- **Matching Shapes (`/matching-shapes`)**: Visual shape recognition activity pairing 6 Lucide shapes (`Circle`, `Square`, `Triangle`, `Star`, `Heart`, `Hexagon`) with 4 shuffled label choices.

---

## System Architecture

### High-Level Component Architecture

```mermaid
flowchart TB
  User["User / Child & Caregiver"] --> Browser["Next.js App Router Client (React 18 + Tailwind CSS + shadcn/ui)"]

  subgraph Client["Client Layer (src/app & src/components)"]
    Header["Navigation Header (src/components/ui/header.tsx)"]
    HomeUI["Home & EmotionAnalyzer (src/app/page.tsx, emotion-analyzer.tsx)"]
    Activities["7 Interactive Activity Pages (/drawing, /breathing, /puzzle, /missing-letter, /tic-tac-toe, /memory-game, /matching-shapes)"]
    StaticData["Placeholder Image Catalog (src/lib/placeholder-images.json)"]
    LocalAssets["Local Puzzle Assets (public/images/puzzle-*.jpg)"]
    Browser --> Header
    Browser --> HomeUI
    Browser --> Activities
    Activities --> StaticData
    StaticData --> LocalAssets
  end

  subgraph Server["Server & AI Layer (Next.js Server Actions + Genkit)"]
    Action["analyzeImageAndPredictEmotion (Server Action)"]
    Guardrail["Age Guardrail (rejects age over 14)"]
    Flow["analyzeImageAndPredictEmotionFlow (ai.defineFlow + Zod schemas)"]
    Prompt["analyzeImageAndPredictEmotionPrompt (ai.definePrompt)"]
    Polyfill["SlowBuffer Polyfill (src/ai/slow-buffer-polyfill.ts)"]
    GenkitCfg["Genkit Instance (src/ai/genkit.ts: googleai/gemini-3.5-flash-lite)"]
    Env["Environment (.env: GEMINI_API_KEY)"]

    HomeUI -- "photoDataUri (Base64 Data URI)" --> Action
    Action --> Flow
    Flow --> Prompt
    Prompt --> GenkitCfg
    Polyfill --> GenkitCfg
    Env --> GenkitCfg
    Flow --> Guardrail
    Guardrail -- "age, emotion, confidence, recommendedActivities" --> HomeUI
  end

  subgraph External["External Services"]
    GeminiAPI["Google Gemini API (generativelanguage.googleapis.com)"]
    Unsplash["Unsplash CDN (Hero Banner Image)"]
    AppHosting["Firebase App Hosting (apphosting.yaml)"]
  end

  GenkitCfg -- "Multimodal generateContent" --> GeminiAPI
  HomeUI --> StaticData
  StaticData --> Unsplash
  Server -. "Deployed via" .-> AppHosting
```

### Emotion Analysis Request Flow

```mermaid
sequenceDiagram
  actor U as User
  participant C as EmotionAnalyzer (Client)
  participant S as analyzeImageAndPredictEmotion (Server Action)
  participant G as Genkit + Gemini 3.5 Flash Lite

  U->>C: Upload image (PNG / JPG / WEBP)
  C->>C: Validate image/* MIME & read Base64 Data URI via FileReader
  U->>C: Click "Analyze Image"
  C->>S: Call analyzeImageAndPredictEmotion({ photoDataUri })
  S->>G: Run analyzeImageAndPredictEmotionFlow with Zod output schema
  G-->>S: { age, emotion, confidence, recommendedActivities }
  alt age > 14
    S-->>C: Throw Error("Age should be less than 14.")
    C-->>U: Render destructive Alert
  else age <= 14
    S-->>C: Return validated prediction + activity list
    C->>C: Map activity names to Next.js routes via activityMap
    C-->>U: Display Age, Emotion, Confidence & clickable Activity Links
  end
```

---

## Emotion-to-Activity Routing

Based on the prompt specification in `src/ai/flows/analyze-image-predict-emotion.ts` and route mapping in `src/components/emotion-analyzer.tsx`:

| Predicted Emotion | Recommended Activities | Target Routes |
| :--- | :--- | :--- |
| **Happy** | Drawing, Tic-Tac-Toe Game, Memory Game | `/drawing`, `/tic-tac-toe`, `/memory-game` |
| **Sad** | Puzzle Game, Missing Letter Game | `/puzzle`, `/missing-letter` |
| **Angry** | Breathing Exercise, Puzzle Game, Matching Shapes Game | `/breathing`, `/puzzle`, `/matching-shapes` |
| **Fear** | Breathing Exercise, Matching Shapes Game, Memory Game | `/breathing`, `/matching-shapes`, `/memory-game` |

---

## Screenshots

<table>
  <tr>
    <td width="50%" valign="top">
      <strong>Home & Emotion Analysis (<code>/</code>)</strong><br />
      <sub>Photo upload card powered by Genkit + Gemini 3.5 Flash Lite.</sub><br /><br />
      <img src="docs/screenshots/home-emotion-analysis.png" alt="Home and Emotion Analysis" width="100%" />
    </td>
    <td width="50%" valign="top">
      <strong>Drawing Space (<code>/drawing</code>)</strong><br />
      <sub>Canvas with brush, flood-fill bucket, eraser, 7 colors, size slider, and PNG export.</sub><br /><br />
      <img src="docs/screenshots/drawing-space.png" alt="Drawing Space" width="100%" />
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <strong>Guided Breathing (<code>/breathing</code>)</strong><br />
      <sub>16-second animated breathing cycle with live countdown and phase cues.</sub><br /><br />
      <img src="docs/screenshots/guided-breathing.png" alt="Guided Breathing" width="100%" />
    </td>
    <td width="50%" valign="top">
      <strong>Puzzle Game (<code>/puzzle</code>)</strong><br />
      <sub>Solvable 3×3 tile-swap image puzzle with reference hint image.</sub><br /><br />
      <img src="docs/screenshots/puzzle-game.png" alt="Puzzle Game" width="100%" />
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <strong>Missing Letter Game (<code>/missing-letter</code>)</strong><br />
      <sub>Hint-guided word completion with Reveal Answer and Next controls.</sub><br /><br />
      <img src="docs/screenshots/missing-letter-game.png" alt="Missing Letter Game" width="100%" />
    </td>
    <td width="50%" valign="top">
      <strong>Tic-Tac-Toe (<code>/tic-tac-toe</code>)</strong><br />
      <sub>Play against a rule-based computer opponent with instant turn feedback.</sub><br /><br />
      <img src="docs/screenshots/tic-tac-toe.png" alt="Tic-Tac-Toe" width="100%" />
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <strong>Memory Game (<code>/memory-game</code>)</strong><br />
      <sub>12-card 3D flip matching game with move counter.</sub><br /><br />
      <img src="docs/screenshots/memory-game.png" alt="Memory Game" width="100%" />
    </td>
    <td width="50%" valign="top">
      <strong>Matching Shapes (<code>/matching-shapes</code>)</strong><br />
      <sub>Match the displayed geometric shape icon to its name.</sub><br /><br />
      <img src="docs/screenshots/matching-shapes.png" alt="Matching Shapes" width="100%" />
    </td>
  </tr>
</table>

---

## Project Structure

```text
ASD-Assistant/
├── .idx/
│   └── dev.nix                         # Firebase Studio / Project IDX workspace config
├── docs/
│   ├── blueprint.md                    # Initial product & visual guidelines
│   └── screenshots/                    # UI screenshots for all 8 routes
├── public/
│   └── images/                         # Local square cartoon puzzle illustrations
├── src/
│   ├── ai/
│   │   ├── dev.ts                      # Genkit dev CLI entrypoint (loads .env via dotenv)
│   │   ├── genkit.ts                   # Genkit + Google GenAI plugin (gemini-3.5-flash-lite)
│   │   ├── slow-buffer-polyfill.ts     # Node.js 25/26+ SlowBuffer compatibility shim
│   │   └── flows/
│   │       └── analyze-image-predict-emotion.ts  # Server Action, Zod schemas & flow
│   ├── app/
│   │   ├── layout.tsx                  # Root layout, PT Sans font, Header & Toaster
│   │   ├── globals.css                 # Theme CSS tokens & 3D/breathing utilities
│   │   ├── page.tsx                    # Home page (hero + EmotionAnalyzer)
│   │   ├── breathing/page.tsx          # Guided Breathing route
│   │   ├── drawing/page.tsx            # Drawing Space route
│   │   ├── matching-shapes/page.tsx    # Matching Shapes route
│   │   ├── memory-game/page.tsx        # Memory Game route
│   │   ├── missing-letter/page.tsx     # Missing Letter route
│   │   ├── puzzle/page.tsx             # Puzzle Game route
│   │   └── tic-tac-toe/page.tsx        # Tic-Tac-Toe route
│   ├── components/
│   │   ├── emotion-analyzer.tsx        # Photo upload, Server Action call & results UI
│   │   ├── drawing-canvas.tsx          # HTML5 canvas drawing & flood-fill tool
│   │   ├── breathing-exercise.tsx      # 4-4-6-2 breathing timer & animation
│   │   ├── puzzle-game.tsx             # 3x3 solvable tile-swap puzzle with local images
│   │   ├── missing-letter-game.tsx     # Hint-guided word game with Reveal Answer
│   │   ├── tic-tac-toe-game.tsx        # Tic-Tac-Toe board & AI opponent
│   │   ├── memory-game.tsx             # 3D flip card memory game
│   │   ├── matching-shapes-game.tsx    # Shape-to-name matching game
│   │   └── ui/                         # Shared shadcn/ui primitives & Header
│   ├── hooks/                          # use-mobile, use-toast
│   └── lib/                            # utils & placeholder-images catalog
├── apphosting.yaml                     # Firebase App Hosting config
├── next.config.ts                      # Next.js image remotePatterns & config
├── tailwind.config.ts                  # Tailwind palette & breathing keyframes
└── package.json                        # Scripts & dependencies
```

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | Next.js `15.3.3` (App Router, Turbopack, Server Actions) |
| **UI & Styling** | React `18`, TypeScript `5`, Tailwind CSS `3.4`, shadcn/ui, Radix UI, Lucide Icons |
| **AI & Orchestration** | Genkit `^1.20.0`, `@genkit-ai/google-genai` (`googleai/gemini-3.5-flash-lite`), Zod |
| **Hosting / Workspace** | Firebase App Hosting (`apphosting.yaml`), Project IDX (`.idx/dev.nix`) |

---

## Getting Started

### Prerequisites

- **Node.js 20+** (including Node 26 via `src/ai/slow-buffer-polyfill.ts`)
- A **Gemini API key** from [Google AI Studio](https://aistudio.google.com/apikey)

### Local Setup

1. **Clone the repository and install dependencies:**
   ```bash
   git clone https://github.com/skandhaavadhani25/ASD-Assistant.git
   cd ASD-Assistant
   npm install
   ```

2. **Configure environment variables:**
   Create a `.env` file in the project root (already ignored by `.gitignore`):
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:9002](http://localhost:9002) in your browser.

### Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts Next.js dev server with Turbopack on port `9002` |
| `npm run genkit:dev` | Launches the Genkit Developer UI (`src/ai/dev.ts`) |
| `npm run genkit:watch` | Launches Genkit Developer UI in watch mode |
| `npm run build` | Builds the production Next.js bundle |
| `npm run start` | Runs the production Next.js server |
| `npm run lint` | Runs `next lint` |
| `npm run typecheck` | Runs `tsc --noEmit` |
