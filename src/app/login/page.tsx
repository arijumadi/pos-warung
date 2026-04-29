"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/useAuthStore";
import { KeyRound, User, Loader2 } from "lucide-react";

export default function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState("");
  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [localError, setLocalError] = useState("");

  const router = useRouter();
  const { login, register, isLoading, error } = useAuthStore();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLocalError("");

    if (isRegister) {
      if (!name.trim()) {
        setLocalError("Nama harus diisi");
        return;
      }
      if (pin !== confirmPin) {
        setLocalError("PIN tidak cocok");
        return;
      }
      try {
        await register(name.trim(), pin);
        router.push("/dashboard");
      } catch {
        // error handled by store
      }
    } else {
      try {
        await login(pin);
        router.push("/dashboard");
      } catch {
        // error handled by store
      }
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 bg-zinc-50">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <p className="text-5xl mb-4">🏪</p>
          <h1 className="text-2xl font-bold text-zinc-900">POS Warung</h1>
          <p className="text-sm text-zinc-600 mt-1">
            {isRegister ? "Daftar akun baru" : "Masuk dengan PIN"}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
              <input
                type="text"
                placeholder="Nama pemilik warung"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full pl-10 pr-4 py-3 text-sm rounded-xl border border-zinc-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                autoFocus
              />
            </div>
          )}

          <div className="relative">
            <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
            <input
              type="password"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={6}
              placeholder="PIN (4-6 digit)"
              value={pin}
              onChange={(e) =>
                setPin(e.target.value.replace(/\D/g, "").slice(0, 6))
              }
              className="w-full pl-10 pr-4 py-3 text-sm rounded-xl border border-zinc-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 tracking-[0.3em] text-center text-lg"
              autoFocus={!isRegister}
            />
          </div>

          {isRegister && (
            <div className="relative">
              <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
              <input
                type="password"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={6}
                placeholder="Konfirmasi PIN"
                value={confirmPin}
                onChange={(e) =>
                  setConfirmPin(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
                className="w-full pl-10 pr-4 py-3 text-sm rounded-xl border border-zinc-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 tracking-[0.3em] text-center text-lg"
              />
            </div>
          )}

          {(localError || error) && (
            <p className="text-xs text-red-500 text-center bg-red-50 py-2 px-3 rounded-lg">
              {localError || error}
            </p>
          )}

          <button
            type="submit"
            disabled={isLoading || pin.length < 4}
            className="w-full py-3 bg-blue-600 text-white text-sm font-semibold rounded-xl active:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
          >
            {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
            {isRegister ? "Daftar" : "Masuk"}
          </button>
        </form>

        <p className="text-center text-xs text-zinc-500 mt-6">
          {isRegister ? "Sudah punya akun?" : "Belum punya akun?"}{" "}
          <button
            onClick={() => {
              setIsRegister(!isRegister);
              setLocalError("");
              setName("");
              setPin("");
              setConfirmPin("");
            }}
            className="text-blue-600 font-medium"
          >
            {isRegister ? "Masuk" : "Daftar"}
          </button>
        </p>
      </div>
    </div>
  );
}
