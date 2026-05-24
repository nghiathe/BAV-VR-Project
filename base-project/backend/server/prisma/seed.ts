import { PrismaClient } from "../generated/prisma";
import * as bcrypt from "bcrypt";

const prisma = new PrismaClient({
  datasources: { db: { url: process.env.DATABASE_URL } },
});

const DEV_ADMIN_EMAIL = "admin@itde.com";
const DEV_ADMIN_PASSWORD = "Itdehvnh@1961";

async function main() {
  console.log("Seeding roles...");
  await prisma.role.upsert({
    where: { code: "USER" },
    update: {},
    create: { code: "USER", name: "User" },
  });
  await prisma.role.upsert({
    where: { code: "ADMIN" },
    update: {},
    create: { code: "ADMIN", name: "Administrator" },
  });
  await prisma.role.upsert({
    where: { code: "VIP" },
    update: {},
    create: { code: "VIP", name: "VIP User" },
  });
  console.log("Roles seeded.");

  console.log("Seeding default admin user...");
  const passwordHash = await bcrypt.hash(DEV_ADMIN_PASSWORD, 12);
  const adminRole = await prisma.role.findUnique({ where: { code: "ADMIN" } });
  const userRole = await prisma.role.findUnique({ where: { code: "USER" } });
  if (!adminRole || !userRole) throw new Error("Roles not found");

  const existing = await prisma.user.findUnique({
    where: { email: DEV_ADMIN_EMAIL },
    include: { roles: { include: { role: true } } },
  });

  if (existing) {
    await prisma.user.update({
      where: { id: existing.id },
      data: {
        emailVerified: true,
        passwordHash,
        status: "ACTIVE",
      },
    });
    const hasAdmin = existing.roles.some((r) => r.role.code === "ADMIN");
    if (!hasAdmin) {
      await prisma.userRole.create({
        data: { userId: existing.id, roleId: adminRole.id },
      });
    }
    console.log(
      `Admin already exists: ${DEV_ADMIN_EMAIL} (updated emailVerified + password).`,
    );
  } else {
    await prisma.user.create({
      data: {
        email: DEV_ADMIN_EMAIL,
        passwordHash,
        displayName: "Admin",
        emailVerified: true,
        status: "ACTIVE",
        roles: {
          create: [{ roleId: userRole.id }, { roleId: adminRole.id }],
        },
      },
    });
    console.log(`Admin created: ${DEV_ADMIN_EMAIL} / (password as configured)`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
