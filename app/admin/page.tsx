import type { Metadata } from "next";
import { notFound } from "next/navigation";
import AdminApp from "@/components/admin/AdminApp";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

/** Passcode-protected media editor. Every action goes through /api/admin/*, which checks the session. */
export default function AdminPage() {
  // The panel is off until its passcode and storage are set up on the host.
  if (!process.env.ADMIN_SECRET) notFound();
  return <AdminApp />;
}
