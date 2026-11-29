import { betterAuth } from "better-auth";
import { prismaAdapter } from
  "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { prisma } from "@/lib/prisma";

const trustedOrigins = Array.from(
  new Set(
    [
      process.env.BETTER_AUTH_URL,
      process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
      "https://finance-planner-puce-five.vercel.app",
      process.env.NODE_ENV !== "production"
        ? "http://localhost:3000"
        : undefined,
    ].filter((origin): origin is string => Boolean(origin)),
  ),
);

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  emailAndPassword: { enabled: true },
  session: {
    cookieCache: {
      enabled: true,
      maxAge: 5 * 60,
    },
  },
  socialProviders: {
    github: {
      clientId:
        process.env.GITHUB_CLIENT_ID as string,
      clientSecret:
        process.env.GITHUB_CLIENT_SECRET as string,
    },
  },
  // Trusted origins theo môi trường (BETTER_AUTH_URL / Vercel / local dev)
  trustedOrigins,
  // nextCookies() để Server Action set cookie
  plugins: [nextCookies()],
});