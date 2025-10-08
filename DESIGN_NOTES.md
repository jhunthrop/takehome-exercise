# DESIGN NOTES

## Priority 1: Backend

I used `pool.connect()` to get a dedicated client for transactions instead of running BEGIN/COMMIT on the pool directly. This way each transaction stays on the same connection, which prevents race conditions if events with the same correlation key show up at once. It adds a bit of overhead, but it's worth it to avoid data integrity issues.

For performance, I switched to bulk inserts for events and a single UPDATE query for auto-resolve instead of looping. Auto-resolve runs after each batch instead of on a schedule - incidents might sit a bit longer if no new events come in, but with the 5-minute window it's not a big deal. Keeps things simpler without needing a separate cron job.

## Priority 2: Frontend

I went with React Query polling every 30 seconds instead of websockets. Easier to set up and works fine for this. The detail page uses a mutation that invalidates both the detail view and main list when you resolve an incident, so everything updates right away.

## Priority 3: Testing

Filled in the test stubs with focus on the core logic, state transitions and event handling. Mocked the DB so tests don't need a real connection, and kept the assertions loose enough that they won't break if the SQL changes format.
