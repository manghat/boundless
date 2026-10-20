import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { anonymous, oAuthProxy } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";
import { and, eq, notInArray } from "drizzle-orm";
import { db, user, session, account, verification, resources, outcomes, learningEvents, conceptLedger } from "@/lib/db";

/**
 * Google only redirects to URIs registered up front, and every Vercel preview
 * gets a fresh URL. So previews hand the OAuth round-trip to production
 * (oAuthProxy), which exchanges the code and sends the encrypted profile back;
 * the session itself is created on the preview. Production must run this
 * plugin too, and both must share BETTER_AUTH_SECRET.
 */
const https = (host: string | undefined) => (host ? `https://${host}` : undefined);
const productionURL = https(process.env.VERCEL_PROJECT_PRODUCTION_URL);
const deploymentOrigins = [process.env.VERCEL_URL, process.env.VERCEL_BRANCH_URL].map(https);

export const auth = betterAuth({
  // Production pins its canonical domain (the one registered with Google);
  // locally BETTER_AUTH_URL applies.
  baseURL: process.env.VERCEL_ENV === "production" ? productionURL : https(process.env.VERCEL_URL),
  trustedOrigins: [productionURL, ...deploymentOrigins].filter((o): o is string => Boolean(o)),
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
        // Concepts the account already holds keep their entry; the guest's copy goes with the guest.
        await db
          .update(conceptLedger)
          .set({ learnerId: to })
          .where(
            and(
              eq(conceptLedger.learnerId, from),
              notInArray(conceptLedger.conceptId, db.select({ id: conceptLedger.conceptId }).from(conceptLedger).where(eq(conceptLedger.learnerId, to))),
            ),
          );
      },
    }),
    ...(productionURL ? [oAuthProxy({ productionURL })] : []),
    nextCookies(),
  ],
});
