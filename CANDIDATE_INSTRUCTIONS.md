# Candidate Instructions

## Overview
You have **4 hours** to complete this incident management system. The infrastructure is fully set up — focus on implementing the core business logic. Prioritize correctness and clarity over advanced features.

## Quick Start

1. **Setup & Explore:**
   ```bash
   npm run dev:setup  # Install deps + start infrastructure + run migrations
   npm run dev        # Start all services (one terminal)
   ```

2. **Test the scaffold:**
   ```bash
   npm run seed       # Send test events
   ```
   Visit http://localhost:3000 to see the TODO pages

3. **Find TODO markers:**
   ```bash
   grep -r "TODO:" backend/src/
   grep -r "TODO:" frontend/src/
   ```

## Your Implementation Tasks

### Priority 1: Core Backend Logic (2.5 hours)

**A. Event Processing** (`backend/src/services/eventService.ts`)
-  `storeEventBatch()` - Store events in PostgreSQL
-  `getEventsByCorrelationKey()` - Retrieve related events

**B. Incident Management** (`backend/src/services/incidentService.ts`)
-  `processEvent()` - **Core logic!** Group events into incidents
-  `autoResolveExpiredIncidents()` - 5-minute auto-resolution
-  `getAllIncidents()` / `getIncidentById()` - Data retrieval
-  `resolveIncident()` - Manual resolution

**C. API Routes** (`backend/src/routes/`)
-  Complete event and incident endpoint handlers
-  Connect services to HTTP layer

### Priority 2: Frontend Integration (1 hour)

**A. Incident Dashboard** (`frontend/src/pages/IncidentList.tsx`)
-  Fetch incidents from API using React Query
-  Real-time updates (30-second polling)
-  Separate open vs resolved incidents

**B. Incident Details** (`frontend/src/pages/IncidentDetail.tsx`)
-  Show incident details + event timeline
-  Manual resolution button
-  Navigate between incidents

### Priority 3: Testing (30 minutes)

**A. Backend Tests** (Complete existing stubs)
-  `backend/src/__tests__/incidentStateMachine.test.ts`
-  `backend/src/__tests__/eventService.test.ts`

**B. Integration Test**
-  Verify end-to-end: seed events → incidents created → UI displays

## Key Requirements

### Incident State Machine
- Events with same `correlationKey` → grouped into incidents
- **State transitions:** `open` → `resolved` (one-way only)
- **Severity escalation:** Higher severity events upgrade incident
- **Auto-resolution:** Incidents resolve after 5 minutes of inactivity
- **Reopening:** Resolved incidents reopen for new ERROR/CRITICAL events

### Technical Specifications
- Use PostgreSQL transactions for data consistency
- Handle severity priority: `CRITICAL` > `ERROR` > `WARN` > `INFO`
- Auto-resolve check on every event batch processing
- Real-time UI updates via polling
- Proper error handling and validation

## Development Tips

**Backend:**
- Database connection: `getDatabase()` returns pg Pool
- UUID generation: `uuidv4()` for new records
- State validation: Use `IncidentState` class from types
- Field mapping: `correlationKey` ↔ `correlation_key`

**Frontend:**
- API client: `incidentsApi` and `eventsApi` ready to use
- Data fetching: `useQuery` from `@tanstack/react-query`
- Components: `SeverityBadge`, `StatusBadge`, `IncidentCard` provided
- Date formatting: `date-fns` library available

## Testing Your Work

```bash
# Run all tests
npm run test:all

# Manual testing
npm run seed              # Creates ~12 incidents
open http://localhost:3000 # Check UI

# Wait 6+ minutes, refresh UI to see auto-resolution
```

## Deliverables

1. **Working implementation** of core incident management
2. **Passing tests** for state machine logic
3. **Functional UI** showing incidents and details
4. **Brief documentation** in `DESIGN_NOTES.md` (1-2 paragraphs on trade-offs)

## Optional Enhancements (if time permits)
- AI summary endpoint implementation
- Enhanced error handling and edge cases
- Performance optimizations
- Additional test coverage

## Need Help?
- Check the existing type definitions for data structures
- Look at database schema in `backend/src/database/migrate.ts`
- Reference the working components (Header, badges) for patterns
- Test frequently with `npm run seed` and UI

**Focus on getting the core incident processing logic working first — that’s the heart of the system!**

Good luck! 🚀
