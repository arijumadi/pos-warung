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
    const search = searchParams.get("search") || "";

    const products = await prisma.product.findMany({
      where: search
        ? {
            OR: [
              { name: { contains: search } },
              { barcode: { contains: search } },
            ],
          }
        : undefined,
      orderBy: { name: "asc" },
    });

    return json(products);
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
    const { name, barcode, buyPrice, sellPrice, currentStock, minStockAlert, image } = body;

    if (!name || !buyPrice || !sellPrice) {
      return error("Nama, harga beli, dan harga jual harus diisi");
    }

    if (barcode) {
      const existing = await prisma.product.findUnique({
        where: { barcode },
      });
      if (existing) {
        return error("Barcode sudah digunakan", 409);
      }
    }

    const product = await prisma.product.create({
      data: {
        name,
        barcode: barcode || null,
        buyPrice: Number(buyPrice),
        sellPrice: Number(sellPrice),
        currentStock: Number(currentStock || 0),
        minStockAlert: Number(minStockAlert || 5),
        image: image || "📦",
      },
    });

    return json(product, 201);
  } catch {
    return error("Terjadi kesalahan server", 500);
  }
}
