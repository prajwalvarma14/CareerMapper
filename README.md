# ðŸ§­ CareerMapper â€” Autonomous AI Career Architect & Roadmap Visualizer

[![React](https://img.shields.io/badge/React-19.2-blue.svg?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue.svg?logo=typescript)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-7.x-purple.svg?logo=vite)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.x-38bdf8.svg?logo=tailwindcss)](https://tailwindcss.com/)
[![ReactFlow](https://img.shields.io/badge/Graph-@xyflow/react-pink.svg)](https://reactflow.dev/)
[![Groq API](https://img.shields.io/badge/AI-Groq_LLM-f55036.svg)](https://groq.com/)
[![Supabase](https://img.shields.io/badge/Database-Supabase-3ecf8e.svg?logo=supabase)](https://supabase.com/)
[![Vercel](https://img.shields.io/badge/Deployed-Vercel-black.svg?logo=vercel)](https://vercel.com/)

**CareerMapper** is an AI-powered career planning, personalized guidance, and dynamic roadmap visualization platform. It combines an adaptive AI assessment questionnaire with an interactive node-graph visualizer (`@xyflow/react`), live job market skill matching, and personalized career roadmaps.

---

## ðŸ“– What This Code Is About

Traditional career counseling is rigid, expensive, and fails to dynamically adapt to an individualâ€™s evolving technical interests, soft skills, and current industry market demand.

**CareerMapper** solves this by creating an autonomous career architect:
1. **Dynamic Adaptive Questionnaire (`QuestionPanel.tsx`)**: Rather than a static quiz, Groq AI evaluates each successive answer in real-time, tailoring subsequent exploratory questions to uncover the userâ€™s true affinities and competencies.
2. **Interactive Node-Graph Career Tree (`MindMapPanel.tsx`)**: Powered by `@xyflow/react`, the userâ€™s career trajectories are rendered as an expandable, clickable mind map. Users can explore branching specializations, prerequisite milestones, and pivot points.
3. **Deep Career Node Insights (`NodeDialog.tsx`)**: Clicking any career node displays detailed day-to-day responsibilities, salary percentiles, critical skills to acquire, and recommended learning pathways.
4. **Live Job Market Alignment (`JobMarket/`)**: Directly connects career aspirations with actual market demand, correlating required tech stacks with live industry postings stored in Supabase.
5. **Serverless AI Gateway (`api/`)**: Built with Vercel serverless functions (`api/ai-guidance.js`, `api/job-suggestions.js`, `api/recommend-path.js`) backed by high-throughput Groq LLM inference with automated key failover.

---

## ðŸ›ï¸ System Architecture

```mermaid
graph TD
    User([User]) <--> Client[React 19 Frontend + Vite]
    
    subgraph UI Experience
        Client --> QA[Adaptive AI Question Panel]
        Client --> Graph[Interactive @xyflow Node Mindmap]
        Client --> JobMkt[Job Market Alignment Hub]
        Client --> Notes[Saved Notes & Career Portfolio]
    end
    
    subgraph Serverless Backend - Vercel api/
        QA <-->|api/ai-guidance| Groq[Groq AI Gateway]
        Graph <-->|api/recommend-path| Groq
        JobMkt <-->|api/job-suggestions| Groq
    end
    
    subgraph Data Layer
        Client <-->|Auth & Session History| Supabase[(Supabase PostgreSQL)]
        Groq <-->|Job Postings & Market Schemas| Supabase
    end
```

---

## ðŸ“‚ Codebase Tour

```
Career Guidance/
â”œâ”€â”€ api/                             # Vercel Serverless Backend
â”‚   â”œâ”€â”€ _groq.js                     # Groq LLM client with multi-key failover
â”‚   â”œâ”€â”€ _supabase.js                 # Server-side Supabase client initialization
â”‚   â”œâ”€â”€ ai-guidance.js               # Adaptive question generator & assessment logic
â”‚   â”œâ”€â”€ job-suggestions.js           # Live job market alignment & match scoring
â”‚   â”œâ”€â”€ recommend-path.js            # Node-graph branch expansion & career path generation
â”‚   â”œâ”€â”€ sessions.js                  # User interview sessions & persistent state
â”‚   â””â”€â”€ user-profile.js              # User persona and skill profile persistence
â”‚
â”œâ”€â”€ src/                             # React 19 Client Application
â”‚   â”œâ”€â”€ components/
â”‚   â”‚   â”œâ”€â”€ MindMapPanel.tsx         # Interactive @xyflow/react career tree
â”‚   â”‚   â”œâ”€â”€ QuestionPanel.tsx        # Dynamic AI interview card with progress indicators
â”‚   â”‚   â”œâ”€â”€ CareerNodeComponent.tsx  # Custom node styling with difficulty & tier badges
â”‚   â”‚   â”œâ”€â”€ NodeDialog.tsx           # Deep dive modal (skills, salaries, learning roadmap)
â”‚   â”‚   â”œâ”€â”€ UserProfilePanel.tsx     # Persona summary, target roles, and session selector
â”‚   â”‚   â”œâ”€â”€ SavedNotesPanel.tsx      # Exportable career advice, takeaways, and notes
â”‚   â”‚   â””â”€â”€ AnimatedBackground.tsx   # Ambient canvas background
â”‚   â”œâ”€â”€ jobmarket/                   # 3D interactive job market portal & company explorer
â”‚   â”œâ”€â”€ lib/                         # Supabase client, ThemeContext, AuthContext
â”‚   â”œâ”€â”€ types/                       # TypeScript definitions for CareerNode, Question, Answer
â”‚   â”œâ”€â”€ App.tsx                      # Root orchestration & panel switching
â”‚   â””â”€â”€ main.tsx                     # Entry mount with ReactFlowProvider
â””â”€â”€ vercel.json                      # Vercel serverless routing and headers
```

---

## ðŸš€ How to Use It

### 1. Prerequisites
- **Node.js** (v18+)
- **Supabase Account**
- **Groq API Key** (from [console.groq.com](https://console.groq.com))

---

### 2. Installation & Setup

```bash
# Clone the repository
git clone https://github.com/prajwalvarma14/CareerMapper.git

# Enter project directory
cd CareerMapper

# Install dependencies
npm install
```

#### Configure Environment Variables:
Create a `.env` file in the project root:
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
GROQ_API_KEY=gsk_your_groq_api_key_here
VITE_GROQ_API_KEY=gsk_your_groq_api_key_here
```

---

### 3. Launching Locally

```bash
# Start local development server
npm run dev
```
Open `http://localhost:5173` in your browser.

---

### 4. Step-by-Step User Workflow

1. **Start Assessment**: Enter your name and current academic/career status (e.g., *Computer Science Undergrad*, *Self-taught Developer*, *Career Pivot*).
2. **Engage with Adaptive AI**: Answer the customized AI-generated prompts. Each response refines the neural career matching model.
3. **Explore the Career Mindmap**:
   - Switch to the **Mindmap** view to see your recommended trajectories rendered as an interactive node network.
   - Click any career node (e.g., *Full-Stack Engineer*, *ML Platform Architect*, *Cloud Solutions Specialist*) to inspect required tech stacks, salary expectations, and difficulty ratings.
4. **Job Market Alignment**: Access the **Job Market** module to view active industry roles matching your custom roadmap nodes.
5. **Export & Save**: Bookmark high-priority pathways and export your career strategy summary directly to PDF or notes.

---

## â˜ï¸ Deployment (Vercel)
The project is configured for one-click deployment on Vercel:
```bash
# Build production bundle
npm run build

# Deploy via Vercel CLI
vercel
```
Ensure `GROQ_API_KEY` and Supabase environment variables are configured in the Vercel Project Settings.

---

## ðŸ“„ License
MIT License Â© Prajwal Varma.
