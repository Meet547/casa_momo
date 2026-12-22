import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Suspense } from "react";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import { AdminLoginCard } from "@/components/admin/AdminLoginCard";
import { getHotelDatabase } from "@/lib/hotel-data";
import {
  createSupabaseAuthServerClient,
  isSupabaseServerConfigured,
} from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Owner Media Studio | Casa Momo",
  robots: { index: false, follow: false },
};

async function AdminGate() {
  const supabaseEnabled = isSupabaseServerConfigured();
  let isAuthenticated = false;

  if (supabaseEnabled) {
    const supabase = await createSupabaseAuthServerClient();
    const { data } = (await supabase?.auth.getUser()) ?? {
      data: { user: null },
    };
    isAuthenticated = Boolean(data.user);
  } else {
    const cookieStore = await cookies();
    isAuthenticated =
      cookieStore.get("casa_momo_demo_admin")?.value === "authenticated";
  }

  if (!isAuthenticated) {
    return <AdminLoginCard supabaseEnabled={supabaseEnabled} />;
  }

  const db = await getHotelDatabase();
  return (
    <AdminDashboardClient initialDb={db} supabaseEnabled={supabaseEnabled} />
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#0E1201] flex items-center justify-center text-[#FFF0CA]/60">
          Loading Casa Momo Studio...
        </div>
      }
    >
      <AdminGate />
    </Suspense>
  );
}
