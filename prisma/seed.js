const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  const adminPassword = await bcrypt.hash('admin123', 10);
  const memberPassword = await bcrypt.hash('member123', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@demo.com' },
    update: {},
    create: {
      email: 'admin@demo.com',
      name: 'Admin User',
      password: adminPassword,
      role: 'ADMIN',
    },
  });

  const member1 = await prisma.user.upsert({
    where: { email: 'member1@demo.com' },
    update: {},
    create: {
      email: 'member1@demo.com',
      name: 'John Doe',
      password: memberPassword,
      role: 'MEMBER',
    },
  });

  const member2 = await prisma.user.upsert({
    where: { email: 'member2@demo.com' },
    update: {},
    create: {
      email: 'member2@demo.com',
      name: 'Jane Smith',
      password: memberPassword,
      role: 'MEMBER',
    },
  });

  const project1 = await prisma.project.create({
    data: {
      name: 'Website Redesign',
      description: 'Overhaul the corporate website with a modern look.',
      priority: 'HIGH',
      status: 'ACTIVE',
      deadline: new Date(new Date().setMonth(new Date().getMonth() + 1)),
      members: {
        connect: [{ id: admin.id }, { id: member1.id }],
      },
      tasks: {
        create: [
          {
            title: 'Design Mockups',
            description: 'Create Figma designs for homepage',
            priority: 'HIGH',
            status: 'IN_PROGRESS',
            dueDate: new Date(new Date().setDate(new Date().getDate() + 7)),
            assigneeId: member1.id,
          },
          {
            title: 'Setup Next.js App',
            description: 'Initialize project with Tailwind',
            priority: 'MEDIUM',
            status: 'COMPLETED',
            assigneeId: admin.id,
          },
        ],
      },
    },
  });

  const project2 = await prisma.project.create({
    data: {
      name: 'Mobile App Launch',
      description: 'Prepare the mobile app for iOS and Android stores.',
      priority: 'MEDIUM',
      status: 'ON_HOLD',
      deadline: new Date(new Date().setMonth(new Date().getMonth() + 2)),
      members: {
        connect: [{ id: admin.id }, { id: member2.id }],
      },
      tasks: {
        create: [
          {
            title: 'App Store Screenshots',
            description: 'Design screenshots for the store listing',
            priority: 'LOW',
            status: 'TODO',
            assigneeId: member2.id,
          },
        ],
      },
    },
  });

  console.log('Seeding finished.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
