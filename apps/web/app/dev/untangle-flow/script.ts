/**
 * PROTOTYPE (throwaway) — #221. A hand-written Untangle on compound interest:
 * three stops (one dropped at the route screen), and a Detour that steps down
 * from "Interest on interest" when the learner is lost or misses three times.
 * Nothing here is generated; the engine walks it like the real policy would.
 */

export type Opt = {
  text: string;
  /** For a check: the right option. For a contrast question: the option that breaks the wrong idea. */
  right: boolean;
  /** The wrong idea this option catches (wrong options on checks only). */
  idea?: string;
  /** The reply written with the option, shown straight after the pick. */
  reply: string;
};

export type Question = { q: string; options: Opt[] };

export type Teaching = {
  /** Set on a re-teach: what this pass does differently. */
  angle?: string;
  resolution?: string;
  fact: string;
  because: string;
  steps: { head: string; body: string }[];
};

export type Fact = {
  stop: string;
  hunch: { q: string; options: string[] };
  /** The first teaching, then the new angles in the order the policy would try them. */
  teachings: Teaching[];
  checks: Question[];
  /** By wrong idea: one contrast question and its fix. */
  contrasts: Record<string, Question & { fix: string }>;
  /** What the reasoning missed, shown under a Partly. */
  partly: string;
  ownWords: string;
  kept: string;
};

export type RouteStop = { key: string; label: string; role: "prerequisite" | "core"; detour?: boolean };

export const GOAL = { key: "goal", label: "Why savings grow faster over time" };

export const ROUTE: RouteStop[] = [
  { key: "rate", label: "What a yearly rate means", role: "prerequisite" },
  { key: "simple", label: "Simple interest", role: "core" },
  { key: "compound", label: "Interest on interest", role: "core" },
];

/** The learner said "I already know this" on the route screen. */
export const DROPPED = ["simple"];

/** The foundation a Detour inserts, and the stop it steps down from. */
export const DETOUR: RouteStop & { from: string } = { key: "multiplier", label: "Percent as a multiplier", role: "prerequisite", detour: true, from: "compound" };

const opt = (text: string, right: boolean, reply: string, idea?: string): Opt => ({ text, right, reply, idea });

export const FACTS: Record<string, Fact> = {
  rate: {
    stop: "rate",
    hunch: {
      q: "You put 100 in a savings account at 5% a year. How much is there after one year?",
      options: ["105", "100.05", "150"],
    },
    teachings: [
      {
        resolution: "It's 105. The 5% means 5 for every 100.",
        fact: "A yearly rate of 5% adds 5 for every 100 you have, once a year.",
        because: "Percent means “per hundred”. So 5% of 100 is 5.",
        steps: [
          { head: "Read 5% as 5 per 100", body: "Each 100 in the account earns 5." },
          { head: "Add it at the end of the year", body: "The bank adds that 5 to your balance." },
        ],
      },
      {
        angle: "This time with an example, numbers and all.",
        fact: "A yearly rate of 5% adds 5 for every 100 you have, once a year.",
        because: "Take 200 at 5%. That's two hundreds, so it earns 2 × 5 = 10. After a year you have 210.",
        steps: [
          { head: "Count the hundreds", body: "200 is two hundreds." },
          { head: "Give each hundred its 5", body: "2 × 5 = 10 of interest." },
        ],
      },
      {
        angle: "This time as a picture you can see.",
        fact: "A yearly rate of 5% adds 5 for every 100 you have, once a year.",
        because: "Picture your money in stacks of 100. At the end of the year, each stack gets 5 coins on top.",
        steps: [],
      },
    ],
    checks: [
      {
        q: "You have 300 at 4% a year. How much interest do you get in one year?",
        options: [
          opt("12", true, "Right. 4 for every 100, and you have three hundreds: 3 × 4 = 12."),
          opt("4", false, "4 would be right only for exactly 100. The rate is 4 for every 100, so 300 earns 12.", "The rate is a flat amount"),
          opt("304", false, "304 adds the 4 itself to the balance. But 4% means 4 per 100, so the interest is 12.", "The rate is a number you add"),
        ],
      },
      {
        q: "You have 50 at 10% a year. How much interest do you get in one year?",
        options: [
          opt("5", true, "Right. 10 per 100 is the same as 5 per 50."),
          opt("10", false, "10 is what 100 would earn. 50 is half of that, so it earns 5.", "The rate is a flat amount"),
          opt("60", false, "60 adds the 10 to the balance. 10% of 50 is 5.", "The rate is a number you add"),
        ],
      },
      {
        q: "The rate on your account goes from 2% to 4%. What happens to the yearly interest?",
        options: [
          opt("It doubles", true, "Right. 4 per 100 is twice 2 per 100, whatever the balance."),
          opt("It goes up by 2", false, "It goes up by 2 for every 100, not by 2 in total. On 500 that's 10 more.", "The rate is a flat amount"),
        ],
      },
    ],
    contrasts: {
      "The rate is a flat amount": {
        q: "Two people both get 4% a year. One has 100. The other has 1,000. Do they get the same interest?",
        options: [opt("No, the one with 1,000 gets ten times more", true, "That's it."), opt("Yes, both get 4", false, "Not quite.")],
        fix: "4% is 4 for every 100. 1,000 is ten hundreds, so it earns 40. The interest grows with the balance.",
      },
      "The rate is a number you add": {
        q: "Is 4% of 300 the same as 300 + 4?",
        options: [opt("No, 4% of 300 is 12", true, "That's it."), opt("Yes, it's 304", false, "Not quite.")],
        fix: "A percent is a share of the balance, not a number to add on. 4% of 300 is 12.",
      },
    },
    partly: "Your thinking took 4% as 4 off the top. The pick was right, but the reason is 4 for every 100.",
    ownWords: "In your own words: why does 300 earn more than 100 at the same rate?",
    kept: "A 5% rate adds 5 for every 100, once a year.",
  },

  compound: {
    stop: "compound",
    hunch: {
      q: "100 earns 10% a year, and you leave it alone. After two years, is it exactly 120?",
      options: ["Exactly 120", "A bit more than 120", "A bit less than 120"],
    },
    teachings: [
      {
        resolution: "It's 121, a bit more than 120.",
        fact: "Each year's interest joins the balance, so next year's interest is worked out on a bigger amount.",
        because: "Year one: 10% of 100 is 10, so you have 110. Year two: 10% of 110 is 11, so you have 121.",
        steps: [
          { head: "Year one", body: "100 earns 10. The balance is now 110." },
          { head: "Year two", body: "110 earns 11. The balance is now 121." },
          { head: "The extra 1", body: "That 1 is interest earned on last year's interest." },
        ],
      },
      {
        angle: "This time side by side with a case where it breaks.",
        fact: "Each year's interest joins the balance, so next year's interest is worked out on a bigger amount.",
        because: "Take the interest out each year and you earn 10, then 10 again: 120. Leave it in and you earn 10, then 11: 121.",
        steps: [
          { head: "Taken out", body: "The balance stays 100, so every year earns 10." },
          { head: "Left in", body: "The balance grows, so every year earns a little more." },
        ],
      },
      {
        angle: "This time step by step, with the multiplier.",
        fact: "Each year's interest joins the balance, so next year's interest is worked out on a bigger amount.",
        because: "Each year multiplies the balance by 1.1. 100 × 1.1 = 110. Then 110 × 1.1 = 121.",
        steps: [
          { head: "Year one", body: "100 × 1.1 = 110." },
          { head: "Year two", body: "110 × 1.1 = 121. The second 1.1 works on the bigger number." },
        ],
      },
    ],
    checks: [
      {
        q: "200 earns 10% a year, left alone. How much interest comes in year two?",
        options: [
          opt("22", true, "Right. Year one brings 20, so year two works on 220. 10% of 220 is 22."),
          opt("20", false, "20 is 10% of the starting 200. By year two the balance is 220, so the interest is 22.", "Interest is always worked out on the starting amount"),
          opt("40", false, "Interest doesn't double each year. It's 10% of the new balance: 10% of 220 is 22.", "Interest doubles each year"),
        ],
      },
      {
        q: "1,000 earns 10% a year, left alone. What is the balance after two years?",
        options: [
          opt("1,210", true, "Right. 1,000 becomes 1,100, then 1,100 earns 110 more."),
          opt("1,200", false, "1,200 adds 100 twice. But year two works on 1,100, so it earns 110.", "Interest is always worked out on the starting amount"),
          opt("1,400", false, "That has the interest doubling. Year two earns 110, not 200.", "Interest doubles each year"),
        ],
      },
      {
        q: "Two accounts both pay 5% a year. You take the interest out of one and leave it in the other. After ten years, which has more?",
        options: [
          opt("The one you leave it in", true, "Right. Left in, the interest earns interest too."),
          opt("They end the same", false, "They'd match only if interest were worked out on the starting amount. Left in, it grows on a bigger balance.", "Interest is always worked out on the starting amount"),
        ],
      },
    ],
    contrasts: {
      "Interest is always worked out on the starting amount": {
        q: "Year one adds 10 to your 100. In year two, is the 10% worked out on 100 or on 110?",
        options: [opt("On 110, the new balance", true, "That's it."), opt("On 100, the starting amount", false, "Not quite.")],
        fix: "The bank works out interest on what's in the account now. After year one that's 110, so year two earns 11, not 10.",
      },
      "Interest doubles each year": {
        q: "At 10% a year, 100 earns 10 in year one. Does it earn 20 in year two?",
        options: [opt("No, it earns 11", true, "That's it."), opt("Yes, it earns 20", false, "Not quite.")],
        fix: "The rate stays 10%. Only the balance grows, so the interest grows a little: 10% of 110 is 11.",
      },
    },
    partly: "Your thinking said the rate goes up each year. It doesn't. The rate stays 10%; the balance it works on grows.",
    ownWords: "In your own words: where does the extra 1 in 121 come from?",
    kept: "Interest joins the balance, so next year earns on it too.",
  },

  multiplier: {
    stop: "multiplier",
    hunch: { q: "Adding 10% to a number is the same as multiplying it by what?", options: ["1.1", "10", "0.1"] },
    teachings: [
      {
        resolution: "It's 1.1.",
        fact: "Adding 10% is the same as multiplying by 1.1.",
        because: "100 plus 10% is 110. And 100 × 1.1 is also 110. The 1 keeps what you had; the 0.1 is the 10%.",
        steps: [
          { head: "The 1", body: "Keeps the balance you started with." },
          { head: "The 0.1", body: "Adds the 10% on top." },
        ],
      },
      {
        angle: "This time with an example, numbers and all.",
        fact: "Adding 10% is the same as multiplying by 1.1.",
        because: "50 × 1 = 50, and 50 × 0.1 = 5. Together that's 55, which is 50 plus 10%.",
        steps: [],
      },
    ],
    checks: [
      {
        q: "Adding 5% to a number is the same as multiplying it by what?",
        options: [
          opt("1.05", true, "Right. The 1 keeps the number; the 0.05 adds the 5%."),
          opt("0.05", false, "Multiplying by 0.05 gives only the 5%, not the new total. You need 1.05 to keep what you had.", "Multiplying by the rate alone adds it"),
          opt("5", false, "Multiplying by 5 makes it five times bigger. 5% is 0.05, so adding it means × 1.05.", "A percent is a whole number"),
        ],
      },
      {
        q: "You multiply 200 by 1.1. What did you just do?",
        options: [
          opt("Added 10% to 200", true, "Right. 200 × 1.1 = 220, which is 200 plus 10%."),
          opt("Took 10% of 200", false, "10% of 200 is 200 × 0.1 = 20. Times 1.1 keeps the 200 and adds the 20.", "Multiplying by the rate alone adds it"),
        ],
      },
    ],
    contrasts: {
      "Multiplying by the rate alone adds it": {
        q: "100 × 0.1 is 10. Is 10 the new balance, or just the interest?",
        options: [opt("Just the interest", true, "That's it."), opt("The new balance", false, "Not quite.")],
        fix: "× 0.1 gives only the 10% part. To keep the 100 and add the 10, multiply by 1.1.",
      },
      "A percent is a whole number": {
        q: "Is 100 × 5 the same as adding 5% to 100?",
        options: [opt("No, that gives 500", true, "That's it."), opt("Yes", false, "Not quite.")],
        fix: "5% is 5 per 100, which is 0.05. Adding it means × 1.05, giving 105.",
      },
    },
    partly: "Your thinking said 1.1 means “add 1”. The 1 keeps the number; the 0.1 is the part that's added.",
    ownWords: "In your own words: why is it 1.1 and not 0.1?",
    kept: "Adding 10% is the same as × 1.1.",
  },
};

/** Sample thinking the prototype can drop in, so a right pick can come back Partly. */
export const SAMPLE_THINKING = {
  right: "Each hundred gets its own share, so more hundreds means more interest.",
  wrong: "I think the rate just gets added on top, so it goes up a bit.",
};
