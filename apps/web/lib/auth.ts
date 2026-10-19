import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { anonymous } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";
import { eq } from "drizzle-orm";
import { db, user, session, account, verification, resources, outcomes, learningEvents } from "@/lib/db";

export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: "pg", schema: { user, session, account, verification } }),
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    },
  },
  plugins: [
    anonymous({
      emailDomainName: "guest.broadly.local",
      // A guest who signs in with Google keeps everything they built.
      onLinkAccount: async ({ anonymousUser, newUser }) => {
        const from = anonymousUser.user.id;
        const to = newUser.user.id;
        await db.update(resources).set({ learnerId: to }).where(eq(resources.learnerId, from));
        await db.update(outcomes).set({ learnerId: to }).where(eq(outcomes.learnerId, from));
        await db.update(learningEvents).set({ learnerId: to }).where(eq(learningEvents.learnerId, from));
      },
    }),
    nextCookies(),
  ],
});
