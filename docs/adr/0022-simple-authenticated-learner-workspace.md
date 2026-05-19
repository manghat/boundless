# Simple authenticated learner workspace

Broadly Learning will require real learner identity and workspace scoping from the first version, while avoiding complex teams, roles, classroom administration, social sharing permissions, or enterprise SSO. Commands must carry actor and workspace identity, projection reads must be workspace-scoped, events should record the actor when relevant, and AI task runs should reference scoped objects rather than free-floating learner data.
