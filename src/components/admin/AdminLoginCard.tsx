"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Lock } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { signInDemoAdmin } from "@/app/actions/media";

export function AdminLoginCard({
  supabaseEnabled,
}: {
  supabaseEnabled: boolean;
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passcode, setPasscode] = useState("casamomo");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (supabaseEnabled) {
        const supabase = createSupabaseBrowserClient();
        if (!supabase) {
          setError("Supabase client unavailable.");
          return;
        }
        const { error: authErr } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (authErr) {
          setError(authErr.message);
          return;
        }
      } else {
        const res = await signInDemoAdmin(passcode);
        if (!res.ok) {
          setError(res.error || "Sign in failed");
          return;
        }
      }
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0E1201] flex items-center justify-center px-5 py-16">
      <div className="w-full max-w-md rounded-[12px] border border-[#FFF0CA]/15 bg-[#151A03] p-8 space-y-6">
        <div className="flex items-center justify-between">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#343520] text-[#FFF0CA]">
            <Lock className="h-4 w-4" aria-hidden="true" />
          </div>
          <Link
            href="/"
            className="text-[13px] text-[#FFF0CA]/60 hover:text-[#FFF0CA]"
          >
            ← Back to Site
          </Link>
        </div>

        <div>
          <p className="text-[12px] uppercase tracking-[0.08em] text-[#BC6F45]">
            Casa Momo Studio
          </p>
          <h1 className="mt-1 text-[28px] font-normal text-[#FFF0CA]">
            Owner Media Dashboard
          </h1>
          <p className="mt-2 text-[14px] leading-[1.5] text-[#FFF0CA]/65">
            {supabaseEnabled
              ? "Sign in with your Supabase administrator account to manage room photos, focal points, and reviews."
              : "Running in local JSON storage mode. Enter the studio passcode (default: casamomo) to edit live site media."}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {supabaseEnabled ? (
            <>
              <div className="space-y-1.5">
                <label
                  htmlFor="admin-email"
                  className="block text-[13px] text-[#FFF0CA]/75"
                >
                  Admin Email
                </label>
                <input
                  id="admin-email"
                  type="email"
                  required
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full min-h-[46px] rounded-[6px] border border-[#FFF0CA]/20 bg-[#0E1201] px-3.5 text-[15px] text-[#FFF0CA]"
                />
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="admin-password"
                  className="block text-[13px] text-[#FFF0CA]/75"
                >
                  Password
                </label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full min-h-[46px] rounded-[6px] border border-[#FFF0CA]/20 bg-[#0E1201] px-3.5 text-[15px] text-[#FFF0CA]"
                />
              </div>
            </>
          ) : (
            <div className="space-y-1.5">
              <label
                htmlFor="studio-passcode"
                className="block text-[13px] text-[#FFF0CA]/75"
              >
                Studio Passcode
              </label>
              <input
                id="studio-passcode"
                type="password"
                required
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                className="w-full min-h-[46px] rounded-[6px] border border-[#FFF0CA]/20 bg-[#0E1201] px-3.5 text-[15px] text-[#FFF0CA]"
              />
            </div>
          )}

          {error && (
            <p role="alert" className="text-[13px] text-[#BC6F45]">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-[#FFF0CA] py-3 text-[15px] font-medium text-[#0E1201] hover:bg-[#f1dca6] transition-colors cursor-pointer disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Enter Studio"}
          </button>
        </form>
      </div>
    </div>
  );
}
