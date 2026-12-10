import { LoginForm } from "@/components/dashboard/login-form";
import { Providers } from "@/components/dashboard/providers";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Dashboard Login",
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <Providers>
        <Suspense>
          <LoginForm />
        </Suspense>
      </Providers>
    </main>
  );
}
