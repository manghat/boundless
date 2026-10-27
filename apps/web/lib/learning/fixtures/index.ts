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

type SegmentFacts = Required<Pick<ResourceUnderstanding["segments"][number], "facts" | "chains">>;

/**
 * Hand-written Facts and chains for the sample video, by segment index, in
 * the shape the understanding model now writes. Other segments have none.
 */
export const sampleFacts: Record<number, SegmentFacts> = {
  1: {
    facts: [
      { id: "neuron-holds-a-number", conceptId: "artificial-neuron", statement: "A neuron holds a single number between 0 and 1, its activation." },
      { id: "input-layer-has-784-neurons", conceptId: "network-architecture", statement: "The input layer has one neuron per pixel of a 28×28 image, 784 in all." },
      { id: "output-layer-has-10-neurons", conceptId: "network-architecture", statement: "The output layer has ten neurons, one for each digit." },
    ],
    chains: [],
  },
  4: {
    facts: [
      { id: "weighted-sum-can-be-any-number", conceptId: "weights-and-weighted-sums", statement: "A weighted sum of activations can be any real number." },
      { id: "sigmoid-squashes-into-zero-one", conceptId: "sigmoid-function", statement: "The sigmoid function maps any real number into the range 0 to 1." },
      { id: "bias-shifts-the-threshold", conceptId: "activation-bias", statement: "Adding a bias before the sigmoid shifts how large the weighted sum must be for the neuron to light up." },
      { id: "activation-is-sigmoid-of-sum-plus-bias", conceptId: "sigmoid-function", statement: "A neuron's activation is the sigmoid of its weighted sum plus its bias." },
    ],
    chains: [{ premises: ["weighted-sum-can-be-any-number", "sigmoid-squashes-into-zero-one"], conclusion: "activation-is-sigmoid-of-sum-plus-bias" }],
  },
  6: {
    facts: [
      {
        id: "layer-transition-is-sigma-wa-plus-b",
        conceptId: "matrix-vector-forward-pass",
        statement: "A whole layer's activations are σ(Wa + b): the weight matrix times the previous activations, plus the biases, through the sigmoid.",
      },
    ],
    chains: [{ premises: ["activation-is-sigmoid-of-sum-plus-bias"], conclusion: "layer-transition-is-sigma-wa-plus-b" }],
  },
};

/** The sample understanding as the model writes it now: every segment carries Facts and chains. */
export const sampleUnderstandingWithFacts: ResourceUnderstanding = {
  ...sampleUnderstanding,
  segments: sampleUnderstanding.segments.map((s, i) => ({ ...s, facts: sampleFacts[i]?.facts ?? [], chains: sampleFacts[i]?.chains ?? [] })),
};
