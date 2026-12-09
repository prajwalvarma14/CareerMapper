# CareerMapper

An AI-powered career guidance and interactive roadmap visualizer built with **React 19**, **TypeScript**, **Vite**, **@xyflow/react**, **Groq LLM**, and **Supabase**.

[![React](https://img.shields.io/badge/React-19.2-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-7.3-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.2-38BDF8?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![React Flow](https://img.shields.io/badge/@xyflow/react-12.10-FF0072)](https://reactflow.dev/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E?logo=supabase&logoColor=white)](https://supabase.com/)
[![Vercel](https://img.shields.io/badge/Deploy-Vercel-000000?logo=vercel&logoColor=white)](https://vercel.com/)

---

## Overview

**CareerMapper** replaces static career quizzes with a real-time, adaptive AI workflow. It interviews the user dynamically, maps out branching career trajectories on an interactive node graph, and connects target roles to live job market data.

### Key Features

- **Adaptive AI Assessment (`QuestionPanel.tsx`)**: Generates follow-up questions dynamically via Groq LLM based on each previous answer.
- **Interactive Career Mindmap (`MindMapPanel.tsx`)**: Renders expandable career paths, milestones, and pivot options using `@xyflow/react`.
- **Role Deep-Dive (`NodeDialog.tsx`)**: Inspect required skills, salary ranges, responsibilities, and learning steps for any node.
- **Job Market & Company Explorer (`src/jobmarket/`, `companies.html`)**: Matches career nodes against market postings and company data stored in Supabase.
- **Session Persistence & Notes (`UserProfilePanel.tsx`, `SavedNotesPanel.tsx`)**: Save interview sessions, profiles, and career notes in Supabase.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite 7, React Router 7 |
| **Styling & Motion** | Tailwind CSS 4, Framer Motion, Lucide Icons, GooeyCursor |
| **Visualization** | `@xyflow/react` (node graph), Recharts, `react-circular-progressbar` |
| **Backend / API** | Vercel Serverless Functions (`api/*.js`), Groq LLM API (multi-key failover) |
| **Database & Auth** | Supabase (`@supabase/supabase-js`) |

---

## Architecture

```mermaid
flowchart TD
    User([User]) <--> UI[React 19 + Vite Frontend]

    subgraph Frontend
        UI --> Q[Adaptive Question Panel]
        UI --> M[Interactive @xyflow Mindmap]
        UI --> J[Job Market & Company Explorer]
        UI --> N[User Profile & Saved Notes]
    end

    subgraph Vercel["Vercel Serverless (api/)"]
        Q <-->|/api/ai-guidance| Groq[Groq LLM + Key Failover]
        M <-->|/api/recommend-path| Groq
        J <-->|/api/job-suggestions| Groq
    end

    subgraph Data["Supabase"]
        UI <-->|Auth, Sessions & Notes| DB[(PostgreSQL)]
        Vercel <-->|Profiles & Market Data| DB
    end
```

---

## Project Structure

```text
CareerMapper/
├── api/                         # Vercel serverless functions
│   ├── _groq.js                 # Groq client with multi-key failover
│   ├── _supabase.js             # Server-side Supabase client
│   ├── ai-guidance.js           # Adaptive questionnaire & AI evaluation
│   ├── job-suggestions.js       # Job market matching & scoring
│   ├── recommend-path.js        # Career tree branch expansion
│   ├── sessions.js              # Interview session persistence
│   └── user-profile.js          # User profile & skill persistence
├── src/                         # React + TypeScript application
│   ├── components/              # MindMapPanel, QuestionPanel, NodeDialog, etc.
│   ├── jobmarket/               # Job market explorer module
│   ├── lib/                     # Supabase client, AuthContext, ThemeContext
│   ├── types/                   # Shared TypeScript interfaces
│   ├── App.tsx                  # Root layout & navigation
│   └── main.tsx                 # App entry point
├── JobMarket/                   # Interactive 3D job market assets/pages
├── GooeyCursor-main/            # Custom cursor effect module
├── public/                      # Static assets
├── index.html                   # Landing entry
├── app.html                     # Main application entry
├── companies.html               # Company explorer entry
├── Click here to run.bat        # Windows quick-start launcher
├── package.json                 # Dependencies & scripts
├── vite.config.ts               # Vite configuration
└── vercel.json                  # Vercel build & /api/* rewrites
```

---

## API Endpoints

| Endpoint | Purpose |
| :--- | :--- |
| `/api/ai-guidance` | Evaluates answers and generates the next adaptive question |
| `/api/recommend-path` | Generates and expands career roadmap nodes and branches |
| `/api/job-suggestions` | Scores and returns matching job market roles |
| `/api/sessions` | Saves and loads user assessment sessions |
| `/api/user-profile` | Reads and updates user persona and skill profiles |

---

## Getting Started

### Prerequisites

- **Node.js** 18+
- **Supabase** project URL and anon key
- **Groq API Key** from [console.groq.com](https://console.groq.com)

### Installation

```bash
git clone https://github.com/prajwalvarma14/CareerMapper.git
cd CareerMapper
npm install
```

### Environment Variables

Create a `.env` file in the project root:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
GROQ_API_KEY=gsk_your_groq_api_key
VITE_GROQ_API_KEY=gsk_your_groq_api_key
```

### Run Locally

```bash
npm run dev
```

Or on Windows, double-click `Click here to run.bat`. Then open `http://localhost:5173`.

### Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Vite development server |
| `npm run build` | Build production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint across the project |

---

## Deployment (Vercel)

`vercel.json` is preconfigured to build `dist/` and rewrite `/api/*` to the serverless functions in `api/`:

```bash
npm run build
vercel
```

Add `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `GROQ_API_KEY`, and `VITE_GROQ_API_KEY` in your Vercel project's **Environment Variables** settings.
