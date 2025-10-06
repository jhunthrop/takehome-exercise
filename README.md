# Watchtower Lite — Take-Home Exercise

Welcome! This exercise is a **moderate** challenge designed to replace a live coding session. Please timebox yourself to **about 4 hours**. If you run out of time, leave TODOs and call out trade-offs.

---

## Goal
Build a minimal incident-ops hub that ingests operational events, opens/updates incidents in real time, and provides a small UI for responders. You'll implement:
- a tiny event pipeline,
- an incident **state machine**,
- persistence (PostgreSQL) with a Redis cache, and
- a basic **React + TypeScript** UI.
Optionally, add an **AI summary** endpoint (stubbed, no external key required).

> **Note**: This is a take-home coding exercise. Core business logic needs to be implemented by the candidate. Complete scaffolding and infrastructure is provided.

## Architecture Overview

### Backend (Node.js + TypeScript)
- **Express API** with TypeScript
- **PostgreSQL** for persistent storage
- **Redis** for caching
- **Incident State Machine** with 5-minute auto-resolution
- **Event ingestion** with batch processing
- **AI Summary endpoint** (heuristic implementation)

### Frontend (React + TypeScript)
- **React 18** with TypeScript
- **React Router** for navigation
- **TanStack Query** for data fetching
- **Real-time incident dashboard**
- **Incident detail views** with event timeline

### Database Schema
- **Events table**: Stores all operational events
- **Incidents table**: Tracks incident lifecycle
- **Automatic migrations** on startup

## Quick Start

### Prerequisites
- Docker and Docker Compose
- Node.js 18+ (for local development)

### Running the Application

1. **Start all services:**
   ```bash
   docker compose up --build
   ```

2. **Seed with sample events:**
   ```bash
   npm run seed
   ```
   Or manually:
   ```bash
   curl -XPOST http://localhost:8080/events/batch -H 'content-type: application/json' --data-binary @seed/seed-events.json
   ```

3. **Access the application:**
   - **Frontend UI**: http://localhost:5173
   - **Backend API**: http://localhost:8080
   - **Health check**: http://localhost:8080/health

### Development Setup

#### Option 1: Quick Local Development (Recommended)

1. **One-time setup:**
   ```bash
   npm run dev:setup
   ```
   This installs dependencies, starts PostgreSQL + Redis in Docker, and runs migrations.

2. **Start all services:**
   ```bash
   npm run dev
   ```
   This runs backend, frontend, and infrastructure concurrently in one terminal.

3. **Access the application:**
   - **Frontend**: http://localhost:3000
   - **Backend API**: http://localhost:8080

#### Option 2: Manual Development Setup

1. **Install dependencies:**
   ```bash
   npm run install:all
   ```

2. **Start infrastructure only (PostgreSQL + Redis):**
   ```bash
   npm run dev:infrastructure-setup
   ```

3. **Run database migrations:**
   ```bash
   npm run migrate
   ```

4. **Run services separately:**
   ```bash
   # Terminal 1: Start backend
   npm run dev:backend

   # Terminal 2: Start frontend
   npm run dev:frontend
   ```

#### Testing and Quality

**Run tests:**
```bash
npm run test:all
```

**Lint and typecheck:**
```bash
npm run lint:all
npm run typecheck:all
```

#### Environment Variables

For local development, you can create `.env` files:

**Backend (.env):**
```bash
cp backend/.env.example backend/.env
```

**Frontend (.env):**
```bash
cp frontend/.env.example frontend/.env
```

## API Endpoints

### Events
- `POST /events/batch` - Ingest batch of events
- `GET /events/correlation/:key` - Get events by correlation key

### Incidents
- `GET /incidents` - List all incidents
- `GET /incidents/:id` - Get incident details with events
- `POST /incidents/:id/resolve` - Manually resolve incident
- `POST /incidents/:id/summarize` - Generate AI summary

### Health
- `GET /health` - Service health check

## What's Provided (Scaffolding)

 **Project Setup**: Complete TypeScript + Docker environment
 **Database Schema**: PostgreSQL tables with migrations
 **API Structure**: Express routes with validation middleware
 **Frontend Framework**: React + TypeScript with routing
 **UI Components**: Reusable badges, cards, and layouts
 **Type Definitions**: Complete TypeScript interfaces
 **Testing Framework**: Jest setup with example tests
 **Development Tools**: Hot reload, linting, type checking

## What Needs Implementation (4-Hour Exercise)

 **Event Processing**: Store events and group by correlation key
 **Incident State Machine**: Create and update incidents
 **Auto-Resolution**: 5-minute inactivity window
 **API Endpoints**: Complete route handler implementations
 **Frontend Logic**: Data fetching and state management
 **UI Integration**: Connect components to API
 **Testing**: Complete test implementations

## Testing

### Backend Tests
```bash
cd backend && npm test
```

### Frontend Tests
```bash
cd frontend && npm test
```

### Testing Your Implementation

**Backend Tests:**
- Run `npm run test:all` to execute unit tests
- Key tests: State machine logic and event processing

**Integration Testing:**
1. Start the application: `npm run dev` (or `docker compose up --build`)
2. Send test events: `npm run seed`
3. Check UI: http://localhost:3000 (development) or http://localhost:5173 (Docker)
4. Verify incident creation and correlation
5. Test manual resolution functionality
6. Wait 5+ minutes to verify auto-resolution

**Expected Results:**
- ~12 incidents created from seed data
- Multiple events grouped by correlation key
- Some incidents auto-resolve due to INFO events
- Manual resolution works via UI

## Troubleshooting

### Reset Everything
```bash
npm run reset
```

### Check Logs
```bash
docker compose logs api
docker compose logs ui
```

### Database Issues
```bash
# Run migrations manually
npm run migrate
```
