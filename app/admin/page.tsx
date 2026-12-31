import type { Metadata } from "next";
import AdminApp from "@/components/admin/AdminApp";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

/** Passcode-protected media editor. Every action goes through /api/admin/*, which checks the session. */
export default function AdminPage() {
  return <AdminApp />;
}
