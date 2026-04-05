# AI Recruiting Platform

A multi-tenant AI-powered recruiting platform where companies can enroll, manage candidates, schedule interviews, and run real-time AI-conducted video interviews.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL
- Redis (optional, for session management)

### Installation

1. **Clone and setup backend:**
```bash
cd ai-recruiter/backend
cp .env.example .env
# Edit .env with your database URL and API keys
npm install
npx prisma generate
npx prisma db push
npm run dev
```

2. **Setup frontend:**
```bash
cd ai-recruiter/frontend
npm install
npm run dev
```

3. **Access the application:**
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001

## 🏗️ Architecture

- **Frontend**: Next.js 14 with TypeScript and Tailwind CSS
- **Backend**: Node.js with Express and TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT tokens
- **AI Services**: OpenAI GPT-4o, Deepgram STT/TTS

## 📁 Project Structure

```
ai-recruiter/
├── frontend/          # Next.js application
├── backend/           # Express API server
│   ├── src/
│   │   ├── routes/    # API routes
│   │   ├── middleware/# Auth middleware
│   │   ├── services/  # Business logic
│   │   └── utils/     # Helper functions
│   └── prisma/        # Database schema
└── docs/             # Documentation
```

## 🔧 Environment Variables

### Backend (.env)
```env
DATABASE_URL="postgresql://..."
JWT_SECRET="your-secret-key"
OPENAI_API_KEY="sk-..."
DEEPGRAM_API_KEY="..."
RESEND_API_KEY="..."
```

### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL="http://localhost:3001"
```

## 🗄️ Database Setup

```bash
# Generate Prisma client
npx prisma generate

# Push schema to database
npx prisma db push

# Open Prisma Studio
npx prisma studio
```

## 🚀 Deployment

### Backend (Railway/Render)
```bash
npm run build
npm start
```

### Frontend (Vercel)
```bash
npm run build
npm start
```

## 📚 API Documentation

### Authentication
- `POST /api/auth/company/register` - Register company
- `POST /api/auth/company/login` - Company login
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/candidate/verify` - Verify candidate auth code

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details.