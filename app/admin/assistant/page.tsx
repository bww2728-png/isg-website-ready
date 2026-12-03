import type { Metadata } from "next";
import { AdminDashboard } from "@/components/admin/AdminDashboard";

export const metadata: Metadata = {
  title: "لوحة إدارة المساعد الذكي",
  robots: { index: false, follow: false },
};

export default function AssistantAdminPage() {
  return <AdminDashboard />;
}
