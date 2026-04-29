import { prisma } from "@/lib/prisma";
import { hashPin, createToken } from "@/lib/auth";
import { json, error } from "@/lib/api-helpers";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, pin } = body;

    if (!name || typeof name !== "string" || name.trim().length === 0) {
      return error("Nama harus diisi");
    }

    if (!pin || typeof pin !== "string" || pin.length < 4) {
      return error("PIN minimal 4 digit");
    }

    const existingUsers = await prisma.user.findMany({ take: 1 });
    if (existingUsers.length > 0) {
      return error("User sudah ada. Gunakan login.", 409);
    }

    const pinHash = await hashPin(pin);

    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        pinHash,
      },
    });

    const token = await createToken({ userId: user.id, name: user.name });

    return json(
      {
        token,
        user: { id: user.id, name: user.name },
      },
      201
    );
  } catch {
    return error("Terjadi kesalahan server", 500);
  }
}
