# Auth context boundary before provider choice

Broadly Learning will define an AuthContext boundary for learner identity, workspace identity, session identity, and actor type before choosing a concrete authentication provider. Command handlers, projection reads, workflow steps, and AI task references should depend on AuthContext rather than a vendor SDK, with the provider choice recorded later as an implementation ADR when the app shell begins.
