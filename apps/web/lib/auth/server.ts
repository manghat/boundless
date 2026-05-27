import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { createNeonDatabase, authUser, authSession, authAccount, authVerification } from "@broadly/db";

const databaseUrl = process.env["DATABASE_URL"];
const googleClientId = process.env["GOOGLE_CLIENT_ID"];
const googleClientSecret = process.env["GOOGLE_CLIENT_SECRET"];
const betterAuthSecret = process.env["BETTER_AUTH_SECRET"];
const vercelUrl = process.env["VERCEL_URL"];
const vercelProjectProductionUrl = process.env["VERCEL_PROJECT_PRODUCTION_URL"];
const betterAuthUrl =
  process.env["BETTER_AUTH_URL"] ??
  (vercelProjectProductionUrl ? `https://${vercelProjectProductionUrl}` : undefined);

if (!databaseUrl) {
  throw new Error("DATABASE_URL is required to initialize the auth boundary.");
}
if (!googleClientId || !googleClientSecret) {
  throw new Error("GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET are required for Google OAuth login.");
}
if (!betterAuthSecret) {
  throw new Error("BETTER_AUTH_SECRET is required.");
}

const db = createNeonDatabase(databaseUrl);

const trustedOrigins = [
  betterAuthUrl,
  vercelUrl ? `https://${vercelUrl}` : undefined,
  vercelProjectProductionUrl ? `https://${vercelProjectProductionUrl}` : undefined,
].filter((value): value is string => Boolean(value));

export const auth = betterAuth({
  baseURL: betterAuthUrl,
  secret: betterAuthSecret,
  trustedOrigins,
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: {
      user: authUser,
      session: authSession,
      account: authAccount,
      verification: authVerification,
    },
  }),
  socialProviders: {
    google: {
      clientId: googleClientId,
      clientSecret: googleClientSecret,
    },
  },
  emailAndPassword: { enabled: false },
  user: {
    additionalFields: {
      workspaceId: { type: "string", required: true, input: false },
      learnerId: { type: "string", required: true, input: false },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const ids = assignBroadlyIds(user.email);
          return {
            data: {
              ...user,
              workspaceId: ids.workspaceId,
              learnerId: ids.learnerId,
            },
          };
        },
      },
    },
  },
});

export function assignBroadlyIds(email: string): { workspaceId: string; learnerId: string } {
  const slug = emailToSlug(email);
  return {
    workspaceId: `ws_${slug}`,
    learnerId: `lr_${slug}`,
  };
}

function emailToSlug(email: string): string {
  return email
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}
