import { randomUUID } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import { UserRole } from "../../../generated/prisma/client.js";
import { env } from "../../../config/env.js";
import { logger } from "../../logger/index.js";
import { prisma } from "../client.js";

const PLATFORM_ORG_SLUG = "platform";
const PLATFORM_ORG_NAME = "Platform";

function getAdminSeedConfig() {
  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_CONTACT, ADMIN_PHOTO } =
    env;

  if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
    return null;
  }

  return {
    name: ADMIN_NAME,
    email: ADMIN_EMAIL.toLowerCase(),
    password: ADMIN_PASSWORD,
    phone: ADMIN_CONTACT,
    photo: ADMIN_PHOTO ?? null,
  };
}

async function getOrCreatePlatformOrganization() {
  return prisma.organization.upsert({
    where: { slug: PLATFORM_ORG_SLUG },
    create: {
      name: PLATFORM_ORG_NAME,
      slug: PLATFORM_ORG_SLUG,
    },
    update: {},
  });
}

async function createAuthUser(input: {
  name: string;
  email: string;
  password: string;
  photo: string | null;
}) {
  const hashedPassword = await hashPassword(input.password);
  const authUserId = randomUUID();

  return prisma.$transaction(async (tx) => {
    const authUser = await tx.authUser.create({
      data: {
        id: authUserId,
        name: input.name,
        email: input.email,
        emailVerified: true,
        image: input.photo,
      },
    });

    await tx.authAccount.create({
      data: {
        id: randomUUID(),
        accountId: authUserId,
        providerId: "credential",
        userId: authUserId,
        password: hashedPassword,
      },
    });

    return authUser;
  });
}

export async function seedSystemAdmin(): Promise<void> {
  const config = getAdminSeedConfig();

  if (!config) {
    logger.warn(
      "Skipping system admin seed: ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD are required",
    );
    return;
  }

  const existingBusinessUser = await prisma.user.findUnique({
    where: { email: config.email },
    select: { id: true, role: true },
  });

  if (existingBusinessUser?.role === UserRole.SYSTEM_ADMIN) {
    logger.info({ email: config.email }, "System admin already exists");
    return;
  }

  if (existingBusinessUser) {
    throw new Error(
      `Cannot seed system admin: ${config.email} already exists with role ${existingBusinessUser.role}`,
    );
  }

  const organization = await getOrCreatePlatformOrganization();

  let authUser = await prisma.authUser.findUnique({
    where: { email: config.email },
  });

  if (!authUser) {
    authUser = await createAuthUser(config);
  } else {
    authUser = await prisma.authUser.update({
      where: { id: authUser.id },
      data: {
        name: config.name,
        emailVerified: true,
        image: config.photo,
      },
    });
  }

  await prisma.user.create({
    data: {
      authUserId: authUser.id,
      organizationId: organization.id,
      role: UserRole.SYSTEM_ADMIN,
      name: config.name,
      email: config.email,
      phone: config.phone,
    },
  });

  logger.info({ email: config.email }, "System admin seeded successfully");
}
