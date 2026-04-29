import { prisma } from "@/lib/prisma";
import { verifyToken, extractToken } from "@/lib/auth";
import { json, error, unauthorized, notFound } from "@/lib/api-helpers";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const token = extractToken(request);
  if (!token) return unauthorized("Token diperlukan");

  const user = await verifyToken(token);
  if (!user) return unauthorized("Token tidak valid");

  try {
    const { id } = await params;
    const product = await prisma.product.findUnique({ where: { id } });
    if (!product) return notFound("Produk tidak ditemukan");
    return json(product);
  } catch {
    return error("Terjadi kesalahan server", 500);
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const token = extractToken(request);
  if (!token) return unauthorized("Token diperlukan");

  const user = await verifyToken(token);
  if (!user) return unauthorized("Token tidak valid");

  try {
    const { id } = await params;
    const body = await request.json();
    const { name, barcode, buyPrice, sellPrice, currentStock, minStockAlert, image } = body;

    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) return notFound("Produk tidak ditemukan");

    if (barcode && barcode !== existing.barcode) {
      const dup = await prisma.product.findUnique({ where: { barcode } });
      if (dup) return error("Barcode sudah digunakan", 409);
    }

    const product = await prisma.product.update({
      where: { id },
      data: {
        ...(name !== undefined && { name }),
        ...(barcode !== undefined && { barcode: barcode || null }),
        ...(buyPrice !== undefined && { buyPrice: Number(buyPrice) }),
        ...(sellPrice !== undefined && { sellPrice: Number(sellPrice) }),
        ...(currentStock !== undefined && { currentStock: Number(currentStock) }),
        ...(minStockAlert !== undefined && { minStockAlert: Number(minStockAlert) }),
        ...(image !== undefined && { image }),
      },
    });

    return json(product);
  } catch {
    return error("Terjadi kesalahan server", 500);
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const token = extractToken(request);
  if (!token) return unauthorized("Token diperlukan");

  const user = await verifyToken(token);
  if (!user) return unauthorized("Token tidak valid");

  try {
    const { id } = await params;
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) return notFound("Produk tidak ditemukan");

    await prisma.product.delete({ where: { id } });
    return json({ message: "Produk berhasil dihapus" });
  } catch {
    return error("Terjadi kesalahan server", 500);
  }
}
