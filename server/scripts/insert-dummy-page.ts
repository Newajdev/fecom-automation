import { prisma, disconnectDatabase } from "../src/infrastructure/database/client.js";

const DUMMY_FB_PAGE_ID = "123456789012345";

async function main(): Promise<void> {
  const admin = await prisma.user.findFirst({
    where: { role: "SYSTEM_ADMIN" },
  });

  if (!admin) {
    throw new Error("No system admin found. Run the seed first (npm run db:seed).");
  }

  const page = await prisma.facebookPage.upsert({
    where: { facebookPageId: DUMMY_FB_PAGE_ID },
    create: {
      organizationId: admin.organizationId,
      facebookPageId: DUMMY_FB_PAGE_ID,
      pageName: "Dummy Test Page",
      accessToken: "dummy-page-access-token",
      analysisStatus: "COMPLETED",
      connectedAt: new Date(),
    },
    update: { organizationId: admin.organizationId },
  });
  console.log(`Page "${page.pageName}" ready in org ${admin.organizationId}`);

  const existingConfig = await prisma.aiAgentConfig.findFirst({
    where: { pageId: page.id },
  });
  if (!existingConfig) {
    await prisma.aiAgentConfig.create({
      data: {
        pageId: page.id,
        status: "READY",
        responseMode: "COMMENT_AND_MESSENGER",
        language: "bn",
        personality: "Friendly and helpful sales assistant",
        humanHandoff: true,
        orderCollection: true,
      },
    });
    console.log("AiAgentConfig created");
  }

  const existingTrigger = await prisma.keywordTrigger.findFirst({
    where: { pageId: page.id },
  });
  if (!existingTrigger) {
    await prisma.keywordTrigger.createMany({
      data: [
        {
          pageId: page.id,
          keyword: "price",
          autoMessage: "Please check our latest price list. Inbox us for details!",
          isActive: true,
        },
        {
          pageId: page.id,
          keyword: "delivery",
          autoMessage: "We deliver all over Bangladesh within 2-3 days.",
          isActive: true,
        },
      ],
    });
    console.log("KeywordTriggers created");
  }

  let product = await prisma.product.findFirst({ where: { pageId: page.id } });
  if (!product) {
    product = await prisma.product.create({
      data: {
        pageId: page.id,
        name: "Premium Cotton T-Shirt",
        description: "High quality 100% cotton t-shirt, available in multiple sizes.",
        price: 599.0,
        stock: 100,
        status: "ACTIVE",
        variants: {
          create: [
            { variantName: "Size", variantValue: "M", stock: 40 },
            { variantName: "Size", variantValue: "L", stock: 35 },
            { variantName: "Size", variantValue: "XL", stock: 25 },
          ],
        },
        images: {
          create: [
            { imageUrl: "https://placehold.co/600x600?text=T-Shirt+Front" },
            { imageUrl: "https://placehold.co/600x600?text=T-Shirt+Back" },
          ],
        },
      },
    });
    console.log("Product with variants and images created");
  }

  let customer = await prisma.customer.findFirst({
    where: {
      organizationId: admin.organizationId,
      facebookUserId: "fb-user-987654321",
    },
  });
  if (!customer) {
    customer = await prisma.customer.create({
      data: {
        organizationId: admin.organizationId,
        facebookUserId: "fb-user-987654321",
        name: "Dummy Customer",
        phone: "01700000000",
        address: "House 1, Road 2, Dhanmondi, Dhaka",
      },
    });
    console.log("Customer created");
  }

  const existingConversation = await prisma.conversation.findFirst({
    where: { pageId: page.id },
  });
  if (!existingConversation) {
    await prisma.conversation.create({
      data: {
        pageId: page.id,
        customerId: customer.id,
        source: "FACEBOOK_MESSENGER",
        status: "ACTIVE",
        messages: {
          create: [
            {
              senderType: "CUSTOMER",
              message: "Hi, is the t-shirt available in size L?",
              aiGenerated: false,
            },
            {
              senderType: "AI_AGENT",
              message:
                "Yes! Our Premium Cotton T-Shirt is available in size L. Price is 599 BDT. Would you like to order?",
              aiGenerated: true,
            },
          ],
        },
      },
    });
    console.log("Conversation with messages created");
  }

  const existingOrder = await prisma.order.findFirst({
    where: { pageId: page.id },
  });
  if (!existingOrder) {
    await prisma.order.create({
      data: {
        organizationId: admin.organizationId,
        pageId: page.id,
        customerId: customer.id,
        totalAmount: 1198.0,
        status: "CONFIRMED",
        trackingNumber: "TRK-0001",
        items: {
          create: [{ productId: product.id, quantity: 2, unitPrice: 599.0 }],
        },
      },
    });
    console.log("Order with items created");
  }

  const existingDoc = await prisma.knowledgeBaseDocument.findFirst({
    where: { pageId: page.id },
  });
  if (!existingDoc) {
    await prisma.knowledgeBaseDocument.createMany({
      data: [
        {
          pageId: page.id,
          sourceType: "FAQ",
          sourceReference: null,
          content:
            "Q: What is the delivery time? A: 2-3 business days anywhere in Bangladesh.",
          priority: 70,
        },
        {
          pageId: page.id,
          sourceType: "POLICY",
          sourceReference: null,
          content: "Return policy: products can be returned within 7 days of delivery.",
          priority: 60,
        },
      ],
    });
    console.log("KnowledgeBaseDocuments created");
  }

  const existingLog = await prisma.pageAnalysisLog.findFirst({
    where: { pageId: page.id },
  });
  if (!existingLog) {
    await prisma.pageAnalysisLog.create({
      data: {
        pageId: page.id,
        status: "COMPLETED",
        startedAt: new Date(Date.now() - 5 * 60 * 1000),
        completedAt: new Date(),
      },
    });
    console.log("PageAnalysisLog created");
  }

  console.log("Done. All related tables populated for the dummy page.");
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectDatabase();
  });
