/**
 * Real AI outputs for 3Blue1Brown's "But what is a neural network?"
 * (youtube id aircAruvnKk). Use for UI development and tests — no API calls.
 */
import type { OutcomePlan, ResourceUnderstanding } from "../schemas";
import plan from "./neural-network-plan.json";
import understanding from "./neural-network-understanding.json";

export const sampleUnderstanding = understanding as ResourceUnderstanding;
export const samplePlan = plan as OutcomePlan;
export const sampleVideoId = "aircAruvnKk";
