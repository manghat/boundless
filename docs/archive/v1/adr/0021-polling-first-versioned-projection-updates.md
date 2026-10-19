# Polling-first versioned projection updates

Superseded by ADR 0031.

Broadly Learning will start with polling-based projection updates after commands, using monotonic projection versions so clients can reconcile optimistic state and ignore stale or out-of-order snapshots. Projection APIs should be designed so Server-Sent Events can be added later for richer live updates, with SSE preferred before WebSockets because learning workflow updates are primarily server-to-client.
