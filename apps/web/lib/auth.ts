import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { anonymous, oAuthProxy } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";
import { db, user, session, account, verification } from "@/lib/db";
import { reparentGuest } from "@/lib/learning/reparent";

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
    // A visitor can try Broadly as a guest before signing in (reversing #168,
    // 2026-11-12). Signing in with Google links the guest, and everything they
    // made moves to the account; the guest row is then deleted.
    anonymous({
      emailDomainName: "guest.broadly.local",
      onLinkAccount: async ({ anonymousUser, newUser }) => {
        await reparentGuest(db, anonymousUser.user.id, newUser.user.id);
      },
    }),
    ...(productionURL ? [oAuthProxy({ productionURL })] : []),
    nextCookies(),
  ],
});
