import type { ReactNode } from "react";

export const metadata = {
  title: "Wedding Content Admin | Tanya & Shubham",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <main className="min-h-screen bg-navy text-cream">{children}</main>;
}
