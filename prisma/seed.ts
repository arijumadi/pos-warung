import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import bcrypt from "bcrypt";

const adapter = new PrismaLibSql({ url: "file:./dev.db" });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Seeding database...");

  // Create default user if not exists
  const existingUsers = await prisma.user.findMany();
  if (existingUsers.length === 0) {
    const pinHash = await bcrypt.hash("1234", 10);
    await prisma.user.create({
      data: { name: "Pemilik Warung", pinHash },
    });
    console.log("Created default user (PIN: 1234)");
  }

  // Seed products if empty
  const existingProducts = await prisma.product.findMany();
  if (existingProducts.length === 0) {
    const products = [
      { name: "Indomie Goreng", barcode: "899123456001", buyPrice: 2500, sellPrice: 3500, currentStock: 48, minStockAlert: 10, image: "🍜" },
      { name: "Indomie Kuah Soto", barcode: "899123456002", buyPrice: 2500, sellPrice: 3500, currentStock: 32, minStockAlert: 10, image: "🍲" },
      { name: "Aqua 600ml", barcode: "899123456003", buyPrice: 3000, sellPrice: 5000, currentStock: 5, minStockAlert: 12, image: "💧" },
      { name: "Teh Botol 250ml", barcode: "899123456004", buyPrice: 3500, sellPrice: 5000, currentStock: 3, minStockAlert: 10, image: "🍵" },
      { name: "Kopi Kapal Api Sachet", barcode: "899123456005", buyPrice: 1500, sellPrice: 2500, currentStock: 60, minStockAlert: 10, image: "☕" },
      { name: "Rokok Surya 12", barcode: "899123456006", buyPrice: 18000, sellPrice: 22000, currentStock: 15, minStockAlert: 5, image: "🚬" },
      { name: "Beras 5kg", barcode: "899123456007", buyPrice: 65000, sellPrice: 75000, currentStock: 2, minStockAlert: 3, image: "🍚" },
      { name: "Minyak Goreng 1L", barcode: "899123456008", buyPrice: 17000, sellPrice: 21000, currentStock: 8, minStockAlert: 5, image: "🫗" },
      { name: "Gula Pasir 1kg", barcode: "899123456009", buyPrice: 14000, sellPrice: 17000, currentStock: 12, minStockAlert: 5, image: "🍬" },
      { name: "Telur 1kg", barcode: "899123456010", buyPrice: 26000, sellPrice: 30000, currentStock: 4, minStockAlert: 8, image: "🥚" },
      { name: "Sampoerna Mild 16", barcode: "899123456011", buyPrice: 28000, sellPrice: 33000, currentStock: 0, minStockAlert: 5, image: "🚬" },
      { name: "Pocari Sweat 500ml", barcode: "899123456012", buyPrice: 6000, sellPrice: 8000, currentStock: 9, minStockAlert: 8, image: "🏃" },
    ];

    for (const p of products) {
      await prisma.product.create({ data: p });
    }
    console.log(`Created ${products.length} products`);
  }

  console.log("Seeding complete!");
  await prisma.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
