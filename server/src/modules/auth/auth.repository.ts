import {
  PlanType,
  SubscriptionStatus,
  UserRole,
} from "../../generated/prisma/client.js";
import { prisma } from "../../infrastructure/database/client.js";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function generateUniqueSlug(name: string): Promise<string> {
  const base = slugify(name) || "organization";
  let slug = base;
  let counter = 1;

  while (await prisma.organization.findUnique({ where: { slug } })) {
    slug = `${base}-${counter}`;
    counter += 1;
  }

  return slug;
}

export const authRepository = {
  findBusinessUserByEmail(email: string) {
    return prisma.user.findUnique({
      where: { email },
      include: { organization: true },
    });
  },

  findBusinessUserByAuthUserId(authUserId: string) {
    return prisma.user.findFirst({
      where: { authUserId },
      include: { organization: true },
    });
  },

  async createOrganizationForAuthUser(input: {
    authUserId: string;
    name: string;
    email: string;
    organizationName: string;
    phone?: string;
  }) {
    const slug = await generateUniqueSlug(input.organizationName);

    return prisma.$transaction(async (tx) => {
      const organization = await tx.organization.create({
        data: {
          name: input.organizationName,
          slug,
        },
      });

      const trialPlan = await tx.plan.findFirst({
        where: { type: PlanType.TRIAL },
      });

      if (trialPlan) {
        const startDate = new Date();
        const endDate = new Date(startDate);
        endDate.setDate(endDate.getDate() + trialPlan.durationDays);

        await tx.subscription.create({
          data: {
            organizationId: organization.id,
            planId: trialPlan.id,
            status: SubscriptionStatus.ACTIVE,
            startDate,
            endDate,
          },
        });
      }

      const user = await tx.user.create({
        data: {
          authUserId: input.authUserId,
          organizationId: organization.id,
          role: UserRole.OWNER,
          name: input.name,
          email: input.email,
          phone: input.phone,
        },
        include: { organization: true },
      });

      return user;
    });
  },
};
