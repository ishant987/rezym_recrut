# AI Recruiting Platform — Full System Blueprint

## Project Overview

A multi-tenant AI-powered recruiting platform where companies can enroll, manage candidates, schedule interviews, and run real-time AI-conducted video interviews with low latency using:

- **STT**: Deepgram (real-time speech-to-text)
- **TTS**: Deepgram TTS (or ElevenLabs)
- **LLM**: OpenAI GPT-4o (interview logic, question generation)
- **Auth**: JWT (company + candidate flows)
- **Local Dev**: ngrok (for webhook/real-time testing)
- **Video**: WebRTC (camera feed, screen monitoring)

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14 (App Router) + TailwindCSS |
| Backend | Node.js + Express (or Next.js API routes) |
| Database | PostgreSQL (via Prisma ORM) |
| Auth | JWT (access + refresh tokens) |
| STT | Deepgram WebSocket API |
| TTS | Deepgram TTS / ElevenLabs |
| LLM | OpenAI GPT-4o (with structured prompts + templates) |
| Email | Nodemailer / Resend |
| Storage | AWS S3 / Cloudflare R2 (CV/resume uploads) |
| Local Tunnel | ngrok |
| Deployment | Vercel (frontend) + Railway/Render (backend) |

---

## System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    PLATFORM CORE                        │
│                                                         │
│  ┌──────────────┐        ┌──────────────────────────┐  │
│  │  Company     │        │   Candidate Portal       │  │
│  │  Dashboard   │        │   (Magic Link / Code)    │  │
│  │              │        │                          │  │
│  │ - Enroll     │        │  - Splash Screen         │  │
│  │ - Manage     │        │  - Auth Code Entry       │  │
│  │   Candidates │        │  - Camera Check          │  │
│  │ - Templates  │        │  - Interview Room        │  │
│  │ - Schedule   │        │                          │  │
│  └──────┬───────┘        └──────────┬───────────────┘  │
│         │                           │                   │
│         └──────────┬────────────────┘                   │
│                    │                                     │
│            ┌───────▼────────┐                           │
│            │  Interview     │                           │
│            │  Engine        │                           │
│            │                │                           │
│            │ Deepgram STT   │                           │
│            │ OpenAI GPT-4o  │                           │
│            │ Deepgram TTS   │                           │
│            │ WebRTC Video   │                           │
│            └────────────────┘                           │
└─────────────────────────────────────────────────────────┘
```

---

## Database Schema

### Tables

#### `companies`
```sql
id          UUID PRIMARY KEY
name        VARCHAR
email       VARCHAR UNIQUE
password    VARCHAR (hashed)
logo_url    VARCHAR
plan        ENUM('starter', 'pro', 'enterprise')
created_at  TIMESTAMP
```

#### `company_users`
```sql
id          UUID PRIMARY KEY
company_id  UUID FK → companies
name        VARCHAR
email       VARCHAR UNIQUE
role        ENUM('admin', 'recruiter', 'viewer')
password    VARCHAR (hashed)
created_at  TIMESTAMP
```

#### `interview_templates`
```sql
id              UUID PRIMARY KEY
company_id      UUID FK → companies
name            VARCHAR
role_title      VARCHAR
description     TEXT
system_prompt   TEXT   -- base AI persona/instruction
intro_script    TEXT   -- agent introduction script
question_flow   JSONB  -- structured question list
evaluation_criteria JSONB
created_at      TIMESTAMP
```

#### `candidates`
```sql
id              UUID PRIMARY KEY
company_id      UUID FK → companies
name            VARCHAR
email           VARCHAR
phone           VARCHAR
cv_url          VARCHAR  -- S3 link
role_applied    VARCHAR
template_id     UUID FK → interview_templates
scheduled_at    TIMESTAMP
auth_code       VARCHAR(8)  -- one-time code
magic_link_token VARCHAR
status          ENUM('invited', 'scheduled', 'completed', 'no_show')
created_at      TIMESTAMP
```

#### `interview_sessions`
```sql
id              UUID PRIMARY KEY
candidate_id    UUID FK → candidates
started_at      TIMESTAMP
ended_at        TIMESTAMP
transcript      JSONB   -- full Q&A transcript
ai_evaluation   JSONB   -- scores, feedback
recording_url   VARCHAR
status          ENUM('live', 'completed', 'failed')
```

---

## User Flows

### Flow 1: Company Enrollment & Setup

```
Company Signup
  → Email verification
  → Company profile setup (name, logo, industry)
  → Redirect to Dashboard

Dashboard Actions:
  → Create Interview Template
  → Add Candidates
  → View Scheduled Interviews
  → View Completed Reports
```

### Flow 2: Create Interview Template

```
Company Dashboard → "New Template"
  → Enter: Role Title
  → Enter: Role Description
  → Upload: Optional JD (parsed for context)
  → Define: Question flow
      - Intro phase (fixed)
      - Technical questions (dynamic or fixed list)
      - Behavioral questions
      - Closing
  → Set: Evaluation criteria (weightage per category)
  → Save Template
```

**Template JSONB Structure:**
```json
{
  "phases": [
    {
      "id": "intro",
      "type": "fixed",
      "agent_says": "Hello! I'm Alex, your AI interviewer today. Welcome, and thank you for joining us.",
      "expects": "candidate_introduction"
    },
    {
      "id": "technical_1",
      "type": "dynamic",
      "topic": "core skills",
      "count": 3,
      "difficulty": "medium",
      "context_from": "cv + role_description"
    },
    {
      "id": "behavioral",
      "type": "fixed_list",
      "questions": [
        "Tell me about a time you faced a challenge at work.",
        "How do you prioritize tasks under pressure?"
      ]
    },
    {
      "id": "closing",
      "type": "fixed",
      "agent_says": "Thank you for your time today! We'll get back to you shortly.",
      "action": "end_interview"
    }
  ],
  "evaluation": {
    "communication": 25,
    "technical_depth": 40,
    "problem_solving": 20,
    "cultural_fit": 15
  }
}
```

### Flow 3: Add Candidate

```
Dashboard → "Add Candidate"
  → Enter: Candidate Name, Email, Phone
  → Upload: CV/Resume (PDF → S3)
  → Select: Role / Template
  → Select: Date & Time for interview
  → System auto-generates:
      - auth_code (8-char alphanumeric)
      - magic_link_token (JWT, 48hr expiry)
  → Email sent to candidate:
      Subject: "Your Interview Invitation from [Company]"
      Body: Link + Auth Code
  → Candidate status → 'invited'
```

### Flow 4: Candidate Login & Interview Entry

```
Candidate receives email
  → Clicks magic link (includes token in query params)
  → Lands on: /interview/join?token=xyz

Splash Screen:
  → Shows: "Welcome, [Name]"
  → Input: Enter your Auth Code
  → Validates token + auth_code match
  → Camera & Mic Permission Check
  → Full-screen mode enforced

Pre-Interview Screen:
  → Instructions shown
  → "Start Interview" button
  → Status → 'live'
```

### Flow 5: AI Interview Session

```
Interview Room Layout:
  ┌──────────────────────────────────────────┐
  │  [Company Logo]         [Timer] [Status] │
  │                                          │
  │  ┌──────────────────┐  ┌──────────────┐ │
  │  │  AI Agent (Left) │  │ Candidate    │ │
  │  │  Avatar +        │  │ Camera Feed  │ │
  │  │  Transcript      │  │ (Right)      │ │
  │  └──────────────────┘  └──────────────┘ │
  │                                          │
  │  [Live Caption Bar]                      │
  └──────────────────────────────────────────┘

Session Flow:
  1. Agent intro (TTS plays intro_script from template)
  2. "Please introduce yourself"
  3. Deepgram STT captures candidate response
  4. Transcript chunk sent to OpenAI with:
     - System prompt (from template)
     - Current phase context
     - CV summary (compressed)
     - Previous exchange (rolling window, last 3 turns)
  5. OpenAI returns next question / follow-up
  6. TTS converts to audio → plays
  7. Loop until all phases complete
  8. Closing script plays
  9. Session ends → evaluation generated
```

---

## API Endpoints

### Auth

```
POST   /api/auth/company/register
POST   /api/auth/company/login
POST   /api/auth/company/refresh
POST   /api/auth/candidate/verify   → validate magic link + auth code
```

### Company (JWT protected)

```
GET    /api/company/profile
PATCH  /api/company/profile

GET    /api/templates
POST   /api/templates
GET    /api/templates/:id
PATCH  /api/templates/:id
DELETE /api/templates/:id

POST   /api/candidates
GET    /api/candidates
GET    /api/candidates/:id
PATCH  /api/candidates/:id
DELETE /api/candidates/:id

POST   /api/candidates/:id/invite    → resend email
```

### Interview

```
GET    /api/interview/session/:candidateId   → load session context
POST   /api/interview/session/start
POST   /api/interview/session/end
POST   /api/interview/transcript/chunk       → save transcript turn
GET    /api/interview/session/:id/report
```

### Reports

```
GET    /api/reports
GET    /api/reports/:sessionId
GET    /api/reports/:sessionId/export        → PDF report
```

---

## AI Interview Engine (Token Optimization)

### Core Strategy: Template-First Prompting

Instead of sending the full context every turn, use a compressed rolling context:

```
SYSTEM PROMPT (sent once, cached):
"You are [Agent Name], an AI interviewer for [Company].
Role: [Role Title]
Candidate: [Name], [Years Experience]
Key Skills from CV: [top 5 bullet points — max 100 tokens]
Interview Phase: {current_phase}
Evaluation Focus: {criteria}
Rules:
- Ask ONE question at a time
- Max 2 follow-ups per topic
- If answer is off-topic, redirect gently
- Keep responses under 60 words
- Do not repeat questions"

USER TURN (per exchange — rolling last 3):
"[Candidate said]: {last_response}
[Current Phase]: {phase}
[Next action]: Ask next question or follow up."
```

### CV Compression (Pre-processing)

Before the interview starts, run a one-time OpenAI call:

```
Prompt: "Summarize this CV in under 120 tokens. 
Focus on: name, total experience, top 3 skills, last role.
Output as: Name | X yrs exp | Skills: A, B, C | Last: [Role @ Company]"
```

Store this compressed summary → reuse across all turns.

### Phase State Machine

```
States: intro → self_intro → technical → behavioral → closing → ended

Transitions triggered by:
- Phase question count exhausted
- Candidate says "I don't know" (2x) → skip to next
- Time limit per phase exceeded
```

---

## Real-Time Communication

### Deepgram STT Integration

```javascript
// WebSocket connection to Deepgram
const dgSocket = new WebSocket(
  'wss://api.deepgram.com/v1/listen?model=nova-2&punctuate=true&interim_results=true',
  ['token', DEEPGRAM_API_KEY]
);

// Stream mic audio → Deepgram → get transcript chunks
// On final transcript → send to OpenAI → get response → TTS
```

### Deepgram TTS

```javascript
// Convert AI response text to audio
const ttsResponse = await fetch('https://api.deepgram.com/v1/speak', {
  method: 'POST',
  headers: { Authorization: `Token ${DEEPGRAM_API_KEY}`, 'Content-Type': 'application/json' },
  body: JSON.stringify({ text: agentResponse, model: 'aura-asteria-en' })
});
// Stream audio → play via Web Audio API
```

### Turn Management

```
State:
  AGENT_SPEAKING   → disable mic, play TTS audio
  CANDIDATE_TURN   → enable mic, start Deepgram stream
  PROCESSING       → disable both, show "thinking..." indicator
  ENDED            → disable everything
```

---

## Email Templates

### Candidate Invitation Email

```
Subject: Your Interview Invitation — [Role] at [Company]

Hi [Candidate Name],

You have been invited to interview for the role of [Role Title] at [Company Name].

📅 Scheduled: [Date & Time] [Timezone]

To join your interview:
1. Click the link below
2. Enter your Auth Code when prompted

🔗 Interview Link: [magic_link_url]
🔑 Auth Code: [auth_code]

This link expires in 48 hours.

Best,
[Company Name] Recruiting Team
```

---

## Security Considerations

| Concern | Solution |
|---|---|
| JWT expiry | Access: 15min, Refresh: 7 days |
| Magic link abuse | Single-use token, 48hr TTL |
| Auth code brute force | 5 attempt limit, then lock |
| Full-screen enforcement | Page Visibility API + tab-switch detection |
| Camera/Mic | MediaDevices.getUserMedia, deny = block entry |
| CV storage | Private S3 bucket, signed URLs only |
| Data privacy | Transcripts encrypted at rest |

---

## Frontend Pages

```
/                          → Landing page (marketing)
/company/login             → Company login
/company/register          → Company registration
/company/dashboard         → Main dashboard
/company/templates         → Template management
/company/templates/new     → Create template
/company/candidates        → Candidate list
/company/candidates/new    → Add candidate
/company/reports           → All reports
/company/reports/:id       → Single report

/interview/join            → Candidate splash (magic link landing)
/interview/room            → Live interview room
/interview/complete        → Post-interview thank you page
```

---

## Local Development Setup (ngrok)

```bash
# Install dependencies
npm install

# Start backend
npm run dev:server   # runs on :3001

# Start frontend
npm run dev          # runs on :3000

# Expose backend for Deepgram webhooks
ngrok http 3001
# Copy the https URL → set as NGROK_URL in .env

# .env file
DATABASE_URL=postgresql://...
JWT_SECRET=your_secret
OPENAI_API_KEY=sk-...
DEEPGRAM_API_KEY=...
S3_BUCKET=...
RESEND_API_KEY=...
NGROK_URL=https://xxxx.ngrok.io
```

---

## Folder Structure

```
/
├── frontend/                    # Next.js app
│   ├── app/
│   │   ├── company/
│   │   │   ├── dashboard/
│   │   │   ├── templates/
│   │   │   ├── candidates/
│   │   │   └── reports/
│   │   └── interview/
│   │       ├── join/
│   │       └── room/
│   ├── components/
│   │   ├── InterviewRoom/
│   │   │   ├── AgentPanel.tsx
│   │   │   ├── CandidateVideo.tsx
│   │   │   ├── TranscriptBar.tsx
│   │   │   └── Controls.tsx
│   │   └── Dashboard/
│   └── lib/
│       ├── deepgram.ts
│       ├── openai.ts
│       └── auth.ts
│
├── backend/                     # Express API
│   ├── routes/
│   │   ├── auth.ts
│   │   ├── company.ts
│   │   ├── templates.ts
│   │   ├── candidates.ts
│   │   └── interview.ts
│   ├── services/
│   │   ├── interviewEngine.ts   # Core AI logic
│   │   ├── emailService.ts
│   │   ├── cvParser.ts
│   │   └── evaluationService.ts
│   ├── middleware/
│   │   ├── auth.ts
│   │   └── rateLimit.ts
│   └── prisma/
│       └── schema.prisma
│
└── docs/
    └── AI_RECRUITING_PLATFORM.md  ← this file
```

---

## Build Order (Recommended)

### Phase 1 — Foundation
1. Database schema + Prisma setup
2. Company auth (register, login, JWT)
3. Template CRUD APIs
4. Candidate CRUD + email invite

### Phase 2 — Candidate Flow
5. Magic link + auth code validation
6. Candidate splash screen + camera check
7. Interview room UI shell

### Phase 3 — AI Engine
8. CV upload + compression (OpenAI one-shot)
9. Deepgram STT WebSocket integration
10. OpenAI turn-based conversation with template prompts
11. Deepgram TTS playback

### Phase 4 — Polish
12. Full-screen enforcement + tab-switch detection
13. Transcript saving + evaluation generation
14. Reports dashboard
15. ngrok testing → Production deploy

---

## Token Budget Reference

| Operation | Est. Tokens | Frequency |
|---|---|---|
| CV compression (1-time) | ~300 input / 120 output | Once per candidate |
| System prompt (cached) | ~250 | Once per session |
| Per interview turn | ~150 input / 60 output | ~15 turns avg |
| Final evaluation | ~800 input / 300 output | Once per session |
| **Total per interview** | **~3,500–4,500 tokens** | Per session |

---

*Generated for AI-assisted development. This document serves as the master blueprint for building the AI Recruiting Platform end-to-end.*