import { prisma } from "@/lib/prisma";
import { verifyToken, extractToken } from "@/lib/auth";
import { json, error, unauthorized } from "@/lib/api-helpers";

export async function GET(request: Request) {
  const token = extractToken(request);
  if (!token) return unauthorized("Token diperlukan");

  const user = await verifyToken(token);
  if (!user) return unauthorized("Token tidak valid");

  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type") as "IN" | "OUT" | null;
    const period = searchParams.get("period") || "all";
    const limit = parseInt(searchParams.get("limit") || "50");

    const where: Record<string, unknown> = {};

    if (type === "IN" || type === "OUT") {
      where.transactionType = type;
    }

    if (period !== "all") {
      const now = new Date();
      now.setHours(23, 59, 59, 999);
      let start: Date;

      if (period === "today") {
        start = new Date();
        start.setHours(0, 0, 0, 0);
      } else if (period === "week") {
        start = new Date(now);
        start.setDate(now.getDate() - 7);
      } else if (period === "month") {
        start = new Date(now);
        start.setMonth(now.getMonth() - 1);
      } else {
        start = new Date(0);
      }

      where.createdAt = { gte: start };
    }

    const transactions = await prisma.transaction.findMany({
      where,
      include: { 
        items: {
          include: {
            product: {
              select: { buyPrice: true }
            }
          }
        } 
      },
      orderBy: { createdAt: "desc" },
      take: limit,
    });

    return json(transactions);
  } catch {
    return error("Terjadi kesalahan server", 500);
  }
}

export async function POST(request: Request) {
  const token = extractToken(request);
  if (!token) return unauthorized("Token diperlukan");

  const user = await verifyToken(token);
  if (!user) return unauthorized("Token tidak valid");

  try {
    const body = await request.json();
    const { transactionType, items } = body;

    if (!transactionType || !["IN", "OUT"].includes(transactionType)) {
      return error("Tipe transaksi harus IN atau OUT");
    }

    if (!items || !Array.isArray(items) || items.length === 0) {
      return error("Minimal satu item harus ada");
    }

    for (const item of items) {
      if (!item.productId || !item.quantity || !item.pricePerUnit) {
        return error("Setiap item harus memiliki productId, quantity, dan pricePerUnit");
      }

      const product = await prisma.product.findUnique({
        where: { id: item.productId },
      });

      if (!product) {
        return error(`Produk dengan ID ${item.productId} tidak ditemukan`);
      }

      if (transactionType === "OUT" && product.currentStock < item.quantity) {
        return error(`Stok ${product.name} tidak mencukupi (tersedia: ${product.currentStock})`);
      }
    }

    const result = await prisma.$transaction(async (tx) => {
      const totalAmount = items.reduce(
        (sum: number, item: { quantity: number; pricePerUnit: number }) =>
          sum + item.quantity * item.pricePerUnit,
        0
      );

      const productNames: Record<string, string> = {};
      const productCosts: Record<string, number> = {};
      for (const item of items) {
        if (!productNames[item.productId]) {
          const p = await tx.product.findUnique({
            where: { id: item.productId },
          });
          productNames[item.productId] = p?.name || "";
          productCosts[item.productId] = p?.buyPrice || 0;
        }
      }

      const transaction = await tx.transaction.create({
        data: {
          transactionType,
          totalAmount,
          items: {
            create: items.map((item: { productId: string; quantity: number; pricePerUnit: number }) => ({
              productId: item.productId,
              productName: productNames[item.productId],
              quantity: item.quantity,
              pricePerUnit: item.pricePerUnit,
              subtotal: item.quantity * item.pricePerUnit,
              capitalPrice: productCosts[item.productId], // Simpan harga beli (modal) saat transaksi ini dibuat
            })),
          },
        },
        include: { items: true },
      });

      for (const item of items) {
        if (transactionType === "OUT") {
          await tx.product.update({
            where: { id: item.productId },
            data: { currentStock: { decrement: item.quantity } },
          });
        } else {
          // Jika Kulakan (IN), kita hitung menggunakan metode Average Cost (Harga Rata-rata)
          const currentProd = await tx.product.findUnique({
            where: { id: item.productId }
          });
          
          if (currentProd) {
            const oldStock = Math.max(0, currentProd.currentStock);
            const oldTotalValue = oldStock * currentProd.buyPrice;
            const newTotalValue = item.quantity * item.pricePerUnit;
            
            // Rumus Harga Rata-rata = (Total Nilai Lama + Total Nilai Baru) / Total Stok Baru
            const newStockTotal = oldStock + item.quantity;
            const averageBuyPrice = Math.round((oldTotalValue + newTotalValue) / newStockTotal);

            await tx.product.update({
              where: { id: item.productId },
              data: { 
                currentStock: { increment: item.quantity },
                buyPrice: averageBuyPrice // Update dengan harga rata-rata yang baru
              },
            });
          }
        }
      }

      return transaction;
    });

    return json(result, 201);
  } catch (e) {
    console.error("Transaction POST error:", e);
    if (e instanceof Error) {
      return error(e.message, 500);
    }
    return error("Terjadi kesalahan server", 500);
  }
}
