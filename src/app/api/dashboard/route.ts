import { prisma } from "@/lib/prisma";
import { verifyToken, extractToken } from "@/lib/auth";
import { json, unauthorized } from "@/lib/api-helpers";

export async function GET(request: Request) {
  const token = extractToken(request);
  if (!token) return unauthorized("Token diperlukan");

  const user = await verifyToken(token);
  if (!user) return unauthorized("Token tidak valid");

  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayTransactions = await prisma.transaction.findMany({
      where: { createdAt: { gte: today } },
    });

    const todayIncome = todayTransactions
      .filter((t) => t.transactionType === "OUT")
      .reduce((sum, t) => sum + t.totalAmount, 0);

    const todayExpense = todayTransactions
      .filter((t) => t.transactionType === "IN")
      .reduce((sum, t) => sum + t.totalAmount, 0);

    const products = await prisma.product.findMany();
    const lowStockProducts = products.filter(
      (p) => p.currentStock <= p.minStockAlert
    );

    const recentTransactions = await prisma.transaction.findMany({
      include: { items: true },
      orderBy: { createdAt: "desc" },
      take: 5,
    });

    return json({
      todayIncome,
      todayExpense,
      lowStockCount: lowStockProducts.length,
      lowStockProducts,
      recentTransactions,
      user: { id: user.userId, name: user.name },
    });
  } catch {
    return json({
      todayIncome: 0,
      todayExpense: 0,
      lowStockCount: 0,
      lowStockProducts: [],
      recentTransactions: [],
      user: { id: user.userId, name: user.name },
    });
  }
}
