import { PrismaClient } from "@prisma/client";
import { addDays } from "date-fns";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Clear existing data
  await prisma.booking.deleteMany();
  await prisma.billboard.deleteMany();

  // Create billboards
  const billboard1 = await prisma.billboard.create({
    data: {
      address: "г. Москва, ул. Добролюбова д. 6А",
    },
  });

  const billboard2 = await prisma.billboard.create({
    data: {
      address: "г. Москва, Тверская ул. д. 15",
    },
  });

  const billboard3 = await prisma.billboard.create({
    data: {
      address: "г. Санкт-Петербург, Невский пр. д. 100",
    },
  });

  const billboard4 = await prisma.billboard.create({
    data: {
      address: "г. Казань, ул. Баумана д. 25",
    },
  });

  const billboard5 = await prisma.billboard.create({
    data: {
      address: "г. Новосибирск, Красный пр. д. 50",
    },
  });

  // Create bookings
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Billboard 1 bookings
  await prisma.booking.create({
    data: {
      advertiserName: "Coca-Cola",
      startDate: addDays(today, 1),
      endDate: addDays(today, 15),
      billboardId: billboard1.id,
    },
  });

  await prisma.booking.create({
    data: {
      advertiserName: "McDonald's",
      startDate: addDays(today, 20),
      endDate: addDays(today, 35),
      billboardId: billboard1.id,
    },
  });

  // Billboard 2 bookings
  await prisma.booking.create({
    data: {
      advertiserName: "Яндекс",
      startDate: addDays(today, -5),
      endDate: addDays(today, 10),
      billboardId: billboard2.id,
    },
  });

  await prisma.booking.create({
    data: {
      advertiserName: "Сбербанк",
      startDate: addDays(today, 15),
      endDate: addDays(today, 45),
      billboardId: billboard2.id,
    },
  });

  await prisma.booking.create({
    data: {
      advertiserName: "МТС",
      startDate: addDays(today, 50),
      endDate: addDays(today, 70),
      billboardId: billboard2.id,
    },
  });

  // Billboard 3 bookings
  await prisma.booking.create({
    data: {
      advertiserName: "Газпром",
      startDate: addDays(today, 2),
      endDate: addDays(today, 25),
      billboardId: billboard3.id,
    },
  });

  // Billboard 4 bookings
  await prisma.booking.create({
    data: {
      advertiserName: "Магнит",
      startDate: addDays(today, 0),
      endDate: addDays(today, 14),
      billboardId: billboard4.id,
    },
  });

  await prisma.booking.create({
    data: {
      advertiserName: "Пятёрочка",
      startDate: addDays(today, 20),
      endDate: addDays(today, 40),
      billboardId: billboard4.id,
    },
  });

  // Billboard 5 - no bookings (empty for testing)

  console.log("✅ Database seeded successfully!");
  console.log(`   📍 Created ${5} billboards`);
  console.log(`   📅 Created ${8} bookings`);
}

main()
  .catch((e) => {
    console.error("❌ Error seeding database:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

