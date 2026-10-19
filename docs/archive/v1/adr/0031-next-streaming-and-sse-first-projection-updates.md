# Next streaming and SSE-first projection updates

Broadly Learning will use Next.js and React streaming for initial UI rendering, and use Server-Sent Events as the preferred first live-update mechanism for post-command projection updates. Polling remains the fallback and compatibility path, and WebSockets remain out of scope unless bidirectional realtime interaction becomes necessary; this supersedes ADR 0021's polling-first posture because the chosen Next.js deployment stack can support streaming route responses without adding a separate realtime service.
