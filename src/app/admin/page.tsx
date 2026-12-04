import { AdminPanel } from "@/components/admin-panel";

export default function AdminPage() {
  return <AdminPanel headAdmin={process.env.HEAD_ADMIN} />;
}
