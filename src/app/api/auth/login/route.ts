import { prisma } from "@/lib/prisma";
import { verifyPin, createToken } from "@/lib/auth";
import { json, error, unauthorized } from "@/lib/api-helpers";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { pin } = body;

    if (!pin || typeof pin !== "string" || pin.length < 4) {
      return error("PIN minimal 4 digit");
    }

    const users = await prisma.user.findMany({ take: 1 });
    if (users.length === 0) {
      return error("Belum ada user terdaftar. Silakan register dulu.", 404);
    }

    const user = users[0];
    const valid = await verifyPin(pin, user.pinHash);
    if (!valid) {
      return unauthorized("PIN salah");
    }

    const token = await createToken({ userId: user.id, name: user.name });

    return json({
      token,
      user: { id: user.id, name: user.name },
    });
  } catch {
    return error("Terjadi kesalahan server", 500);
  }
}
