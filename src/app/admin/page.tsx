import Image from "next/image";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/server/auth";
import { LoginForm } from "@/components/admin/LoginForm";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage({ searchParams }: PageProps<"/admin">) {
  if (await getAdminSession()) redirect("/admin/dashboard");
  const sp = await searchParams;
  const notice = sp.loggedOut ? "You have been signed out." : sp.expired ? "Please sign in to continue." : undefined;
  return (
    <main className="grid min-h-dvh place-items-center bg-gradient-to-br from-white via-brand-50/40 to-white px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center text-center">
          <Image src="/brand/logo-256.png" alt="Approx Technology" width={88} height={88} priority />
          <h1 className="mt-4 font-display text-2xl font-bold text-ink-900">Admin Panel</h1>
          <p className="mt-1 text-sm text-ink-500">Sign in to manage the Approx Technology website.</p>
        </div>
        <div className="rounded-2xl border border-ink-200 bg-white p-6 shadow-soft">
          <LoginForm notice={notice} />
        </div>
        <p className="mt-6 text-center text-xs text-ink-400">Protected area. Access attempts are rate limited.</p>
      </div>
    </main>
  );
}
