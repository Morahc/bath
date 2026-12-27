import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import LoginForm from "@/components/dashboard/login-form";

export const metadata = {
  title: "Dashboard sign in | Classic Luxury Bathrooms",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function ControlPanel() {
  return (
    <main className="grid min-h-svh place-items-center bg-verde px-4 py-12">
      <div className="w-full max-w-sm space-y-6">
        <div className="rounded-sm bg-porcelain p-8 shadow-2xl shadow-black/30">
          <Image
            src="/images/logo.png"
            alt="Classic Luxury Bathrooms"
            width={110}
            height={61}
            className="h-12 w-auto"
          />
          <h1 className="mt-6 font-display text-4xl leading-none text-verde">Dashboard</h1>
          <p className="mt-2 text-sm text-ink-soft">Sign in to manage products and categories.</p>
          <LoginForm />
        </div>
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-sm text-sm text-porcelain/75 transition-colors hover:text-porcelain outline-none focus-visible:ring-2 focus-visible:ring-brass"
        >
          <ArrowLeft className="size-4" />
          Back to the website
        </Link>
      </div>
    </main>
  );
}
