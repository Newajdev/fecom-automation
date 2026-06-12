import { prisma } from "../../infrastructure/database/client.js";

export const facebookRepository = {
  listPagesByOrganization(organizationId: string) {
    return prisma.facebookPage.findMany({
      where: { organizationId },
      orderBy: { pageName: "asc" },
    });
  },

  findPageById(id: string) {
    return prisma.facebookPage.findUnique({ where: { id } });
  },

  findConnectedFacebookPageIds(facebookPageIds: string[]) {
    return prisma.facebookPage.findMany({
      where: { facebookPageId: { in: facebookPageIds } },
      select: { facebookPageId: true, organizationId: true },
    });
  },

  upsertPage(input: {
    organizationId: string;
    facebookPageId: string;
    pageName: string;
    encryptedAccessToken: string;
  }) {
    return prisma.facebookPage.upsert({
      where: { facebookPageId: input.facebookPageId },
      update: {
        pageName: input.pageName,
        accessToken: input.encryptedAccessToken,
        connectedAt: new Date(),
      },
      create: {
        organizationId: input.organizationId,
        facebookPageId: input.facebookPageId,
        pageName: input.pageName,
        accessToken: input.encryptedAccessToken,
        analysisStatus: "PENDING",
        connectedAt: new Date(),
      },
    });
  },

  deletePage(id: string) {
    return prisma.facebookPage.delete({ where: { id } });
  },
};
