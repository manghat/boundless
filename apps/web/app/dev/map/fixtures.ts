import { samplePlan } from "@/lib/learning/fixtures";
import type { MapEdge, MapNode } from "@/lib/learning/schemas";

export type MapFixture = { id: string; name: string; nodes: MapNode[]; edges: MapEdge[] };

const n = (
  id: string,
  label: string,
  role: MapNode["role"],
  bloom: MapNode["bloom"],
  coverage: MapNode["coverage"],
  description: string,
): MapNode => ({ id, label, role, bloom, coverage, description });

/** A busier, hand-built map that exercises every role, edge type and coverage. */
const api: MapFixture = {
  id: "api",
  name: "Busy map",
  nodes: [
    n("ship-api", "Ship a small web API", "goal", "create", "partial", "Build and deploy a tiny API you'd be happy to show someone."),
    n("http-basics", "HTTP basics", "prerequisite", "remember", "covered", "Requests, responses, verbs and status codes — the vocabulary everything else speaks."),
    n("json", "JSON", "prerequisite", "remember", "covered", "How structured data travels between a client and your server."),
    n("terminal", "Using a terminal", "prerequisite", "apply", "not-covered", "Enough command line to run, test and poke at a server."),
    n("routing", "Routing", "core", "understand", "covered", "Mapping a URL and a verb to the code that should answer it."),
    n("handlers", "Request handlers", "core", "apply", "covered", "Small functions that read a request and decide what to send back."),
    n("validation", "Input validation", "core", "analyze", "partial", "Refusing bad input politely, before it reaches anything that matters."),
    n("persistence", "Saving data", "core", "apply", "partial", "Keeping state between requests with a database or a file."),
    n("errors", "Error handling", "core", "evaluate", "covered", "Failing in ways that are clear to the caller and kind to you at 2am."),
    n("middleware", "Middleware", "supporting", "understand", "covered", "Reusable steps that wrap every request — logging, auth, timing."),
    n("testing", "Testing an endpoint", "supporting", "apply", "not-covered", "Proving a route does what you think without clicking around."),
    n("env", "Config & secrets", "supporting", "understand", "not-covered", "Keeping keys and settings out of your code."),
    n("rest", "REST conventions", "supporting", "understand", "covered", "Naming things so strangers can guess how your API behaves."),
    n("auth", "Authentication", "next-level", "apply", "not-covered", "Knowing who is calling, and what they're allowed to do."),
    n("deploy", "Deploying it", "next-level", "apply", "partial", "Getting your API onto a real URL that stays up."),
    n("scaling", "Scaling up", "next-level", "evaluate", "not-covered", "What changes when a hundred people use it at once."),
  ],
  edges: [
    { from: "http-basics", to: "routing", type: "prerequisite" },
    { from: "json", to: "handlers", type: "prerequisite" },
    { from: "terminal", to: "handlers", type: "supports" },
    { from: "routing", to: "ship-api", type: "part-of" },
    { from: "handlers", to: "ship-api", type: "part-of" },
    { from: "validation", to: "handlers", type: "supports" },
    { from: "persistence", to: "ship-api", type: "part-of" },
    { from: "errors", to: "ship-api", type: "part-of" },
    { from: "middleware", to: "handlers", type: "supports" },
    { from: "testing", to: "errors", type: "adjacent-to" },
    { from: "env", to: "persistence", type: "supports" },
    { from: "rest", to: "routing", type: "adjacent-to" },
    { from: "ship-api", to: "auth", type: "next-level" },
    { from: "ship-api", to: "deploy", type: "next-level" },
    { from: "deploy", to: "scaling", type: "next-level" },
    { from: "validation", to: "errors", type: "adjacent-to" },
  ],
};

const neural: MapFixture = {
  id: "neural",
  name: "Neural network (real plan)",
  nodes: samplePlan.map.nodes,
  edges: samplePlan.map.edges,
};

const tiny: MapFixture = {
  id: "tiny",
  name: "Just starting",
  nodes: [
    n("make-bread", "Bake a loaf of bread", "goal", "create", "partial", "Turn flour, water, salt and patience into something worth eating."),
    n("hydration", "Dough hydration", "core", "understand", "covered", "How wet your dough is decides almost everything about the crumb."),
    n("shaping", "Shaping", "core", "apply", "not-covered", "Building tension in the dough so it holds its shape."),
  ],
  edges: [
    { from: "hydration", to: "make-bread", type: "part-of" },
    { from: "shaping", to: "make-bread", type: "part-of" },
  ],
};

export const fixtures: MapFixture[] = [neural, api, tiny];
