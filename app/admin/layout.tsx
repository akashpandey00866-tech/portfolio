import { Suspense } from "react";
import { NavigationFeedback } from "./navigation-feedback";
import "./progress.css";
import "./room.css";
import "./studio-shell.css";
import "./terminal.css";
import "./analytics.css";
import "./theme.css";
import { ThemeRoom } from "@/components/admin/theme";
export const metadata = {
  robots: { index: false, follow: false },
  title: "Portfolio Studio",
};
export const dynamic = "force-dynamic";
export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ThemeRoom>
      <Suspense fallback={null}>
        <NavigationFeedback />
      </Suspense>
      {children}
    </ThemeRoom>
  );
}
