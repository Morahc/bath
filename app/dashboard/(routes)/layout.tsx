import DashboardHeader from "@/components/dashboard/header";
import { Toaster } from "@/components/ui/sonner";

// The dashboard reads with the cookie-free public client too, which on its own
// would let Next.js cache these pages. Admins must always see live data.
export const dynamic = "force-dynamic";

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <DashboardHeader />
      <main>{children}</main>
      <Toaster />
    </>
  );
}
