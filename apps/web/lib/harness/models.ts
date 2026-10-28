import "server-only";
import { generateText, Output } from "ai";
import { z } from "zod";
import { tutor } from "@/lib/ai/tutor";
import { usageFromCall, type AiCallRecord } from "@/lib/learning/cost";
import { RUBRIC, sessionGrade, type Outcome, type Persona, type SessionGrade } from "./cases";
import { CONTROL_LABEL, type Learner, type LearnerAsk, type LearnerReply } from "./play";

/**
 * The evaluation harness's own model calls: a persona playing the learner and
 * a grader scoring the session. Both on the reason role, reported to `record`
 * so their cost is kept apart from the tutor's.
 */
async function call<T>(name: string, schema: z.ZodType<T>, prompt: string, thinking: "low" | "medium", record: (c: AiCallRecord) => void): Promise<T> {
  const { output, usage, providerMetadata } = await generateText({
    model: tutor().model("reason"),
    output: Output.object({ schema, name }),
    providerOptions: { google: { thinkingConfig: { thinkingLevel: thinking } } },
    prompt,
  }).catch((e: unknown) => {
    throw new Error(`harness ${name} call: ${e instanceof Error ? e.message : String(e)}`);
  });
  record({ model: tutor().modelId("reason"), ...usageFromCall({ usage, providerMetadata }) });
  return output;
}

const edgeReply = z.object({
  choice: z.number().int().nullable().describe("1-based number of the option you pick, or null for \"I don't know\"."),
  thinking: z.string().describe("What you, the learner, would type as your thinking, in the first person. Often empty. Never comment on the role-play."),
});
const hunchReply = z.object({ text: z.string().describe("Your guess, in your own words.") });
const checkReply = z.object({
  answer: z.string().describe("Your answer, a sentence or two."),
  thinking: z.string().describe("What you, the learner, would type as your thinking out loud, in the first person. Often empty. Never comment on the role-play."),
  dontKnow: z.boolean().describe("True to press \"I don't know\" instead of answering."),
  control: z
    .enum(["differently", "example", "lost", "move-on"])
    .nullable()
    .describe(
      `Null to answer. Or press one of the page's buttons instead, as this learner really would: "differently" (${CONTROL_LABEL.differently}), "example" (${CONTROL_LABEL.example}), "lost" (${CONTROL_LABEL.lost}), "move-on" (${CONTROL_LABEL["move-on"]}).`,
    ),
});
const contrastReply = z.object({ text: z.string().describe("Your answer to the question.") });
const goalReply = z.object({
  text: z.string().describe("Your explanation of the goal, in your own words, a few sentences."),
  stop: z.boolean().describe("True to press \"Stop here\" instead of explaining, as this learner really would."),
});

function askText(ask: LearnerAsk): string {
  switch (ask.kind) {
    case "edge":
      return `A diagnostic question (you may pick "I don't know"):\n${ask.question}\n${ask.options.map((o, i) => `${i + 1}. ${o}`).join("\n")}`;
    case "hunch":
      return `Before teaching, Broadly asks for your hunch (a guess, never judged):\n${ask.prompt}`;
    case "check":
      return `${ask.attempt > 1 ? "This idea hadn't landed, so Broadly taught it to you again, another way" : "Broadly taught you"}:\n${ask.teaching.resolution} ${ask.teaching.fact} ${ask.teaching.because}\n${ask.teaching.steps.map((s) => `- ${s.head}: ${s.body}`).join("\n")}\n\nNow the check:\n${ask.question}\n\nInstead of answering you can press "I don't know", or one of: ${Object.values(CONTROL_LABEL).join(", ")}.`;
    case "contrast":
      return `Broadly replied: ${ask.reply}\nThen asked:\n${ask.question}`;
    case "goal":
      return `${ask.reply ? `Broadly said of your last explanation: ${ask.reply}\n` : ""}Before finishing, Broadly asks you to explain the goal in your own words, start to finish:\n${ask.goal}\n\nInstead you can press "Stop here".`;
  }
}

/** A persona model answering whatever the page asks, in character. */
export function personaLearner(persona: Persona, outcome: Outcome, record: (c: AiCallRecord) => void): Learner {
  const character = [
    `You are role-playing a learner using Broadly, a tutor, to test it. Stay in character; answer only as this learner would, in plain words, briefly, like someone typing into a learning app.`,
    `You are not a model student. You know only what this learner knows, plus what of the teaching someone like them would really take in from one read: a learner who didn't follow a step gets it wrong, half-right or says they're lost. Never answer from knowledge this learner doesn't have, and never just copy the teaching's wording unless that is what this learner does.`,
    `Who you are: ${persona.brief}`,
    persona.id === "confidently-wrong" ? `The wrong ideas you hold about this goal: ${outcome.wrongIdeas.join(" ")}` : "",
    `Your goal: ${outcome.label}`,
  ]
    .filter(Boolean)
    .join("\n");
  return {
    async respond(ask): Promise<LearnerReply> {
      const steer = ask.kind === "check" && ask.attempt === 1 && persona.firstTry ? `\n\nHow you answer this one: ${persona.firstTry}` : "";
      const prompt = `${character}\n\nThe session so far:\n${ask.soFar}\n\n${askText(ask)}${steer}`;
      switch (ask.kind) {
        case "edge": {
          const r = await call("edge-reply", edgeReply, prompt, "low", record);
          const choice = r.choice === null || r.choice < 1 || r.choice > ask.options.length ? null : r.choice - 1;
          return { kind: "edge", choice, thinking: r.thinking };
        }
        case "hunch":
          return { kind: "hunch", ...(await call("hunch-reply", hunchReply, prompt, "low", record)) };
        case "check":
          return { kind: "check", ...(await call("check-reply", checkReply, prompt, "low", record)) };
        case "contrast":
          return { kind: "contrast", ...(await call("contrast-reply", contrastReply, prompt, "low", record)) };
        case "goal":
          return { kind: "goal", ...(await call("goal-reply", goalReply, prompt, "low", record)) };
      }
    },
  };
}

/** The grader: reads the whole session, Broadly's hidden calls included, and scores it on the rubric. */
export function gradeSession(input: { transcript: string; persona: Persona; outcome: Outcome }, record: (c: AiCallRecord) => void): Promise<SessionGrade> {
  const prompt = `You are auditing a session of Broadly, a tutor that teaches a goal one Fact at a time: a hunch (a guess, never judged), teaching, then a check judged "it", "partly" or "notquite" (or the learner's "I don't know"). A new wrong idea gets one contrast question. A Fact that has not landed is taught again (a step marked "another go at the same Fact"), and instead of answering a check the learner may press a control, shown as "Learner pressed: ...". Before the close the learner explains the goal in their own words; each Fact that explanation misses is taught again before they are asked again. Lines in [brackets] are Broadly's private reading of an answer.

Be strict and specific. Flag each instance once, under the item it best fits, citing the step. An empty list means you found none.

Rubric:
${Object.values(RUBRIC).map((r) => `- ${r}`).join("\n")}

The learner was played by a persona: ${input.persona.label}. ${input.persona.brief}
Wrong ideas commonly held about this goal: ${input.outcome.wrongIdeas.join(" ")}

The session:
${input.transcript}`;
  return call("grade", sessionGrade, prompt, "medium", record);
}
