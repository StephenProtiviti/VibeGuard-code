import { Sidebar } from "@/components/dashboard/sidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar history={[]} />
      <main className="flex-1 overflow-auto p-6">{children}</main>
    </div>
  );
}
