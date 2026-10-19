# Vercel for web deployment

Broadly Learning will deploy `apps/web` to Vercel because the learner-facing app uses Next.js App Router, route handlers, and Better Auth web flows. This decision does not choose the deployment target for `apps/worker`; the worker host remains open because durable outbox claiming and learning workflow execution need an explicit always-on process decision rather than being hidden inside the web deployment.
