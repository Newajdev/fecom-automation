import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { bearer } from "better-auth/plugins/bearer";
import { jwt } from "better-auth/plugins/jwt";
import { env } from "../../config/env.js";
import { parseDurationToSeconds } from "../../common/utils/duration.js";
import { emailService } from "../email/email.service.js";
import { prisma } from "../database/client.js";

export const auth = betterAuth({
  secret: env.BETTER_AUTH_SECRET,
  baseURL: env.BETTER_AUTH_URL,
  basePath: `${env.API_PREFIX}/auth/internal`,
  trustedOrigins: [env.CORS_ORIGIN],
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  user: {
    modelName: "authUser",
  },
  session: {
    modelName: "authSession",
    expiresIn: parseDurationToSeconds(env.JWT_REFRESH_EXPIRES_IN),
    updateAge: 60 * 60 * 24,
  },
  account: {
    modelName: "authAccount",
  },
  verification: {
    modelName: "authVerification",
  },
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    minPasswordLength: 8,
    sendResetPassword: async ({ user, url }) => {
      void emailService.send({
        to: user.email,
        subject: "Reset your password",
        text: `Click the link to reset your password: ${url}`,
      });
    },
  },
  emailVerification: {
    sendVerificationEmail: async ({ user, url }) => {
      void emailService.send({
        to: user.email,
        subject: "Verify your email address",
        text: `Click the link to verify your email: ${url}`,
      });
    },
  },
  ...(() => {
    const socialProviders: Record<
      string,
      { clientId: string; clientSecret: string }
    > = {};

    if (env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET) {
      socialProviders.google = {
        clientId: env.GOOGLE_CLIENT_ID,
        clientSecret: env.GOOGLE_CLIENT_SECRET,
      };
    }

    if (env.FACEBOOK_APP_ID && env.FACEBOOK_APP_SECRET) {
      socialProviders.facebook = {
        clientId: env.FACEBOOK_APP_ID,
        clientSecret: env.FACEBOOK_APP_SECRET,
      };
    }

    return Object.keys(socialProviders).length > 0 ? { socialProviders } : {};
  })(),
  plugins: [
    bearer(),
    jwt({
      jwt: {
        expirationTime: env.JWT_ACCESS_EXPIRES_IN,
        definePayload: async ({ user }) => {
          const businessUser = await prisma.user.findFirst({
            where: { authUserId: user.id },
            select: {
              id: true,
              organizationId: true,
              role: true,
              email: true,
              name: true,
            },
          });

          return {
            sub: user.id,
            email: user.email,
            name: user.name,
            userId: businessUser?.id,
            organizationId: businessUser?.organizationId,
            role: businessUser?.role,
          };
        },
      },
    }),
  ],
});
