import "./room.css";
import "./studio-shell.css";
import "./terminal.css";
import "./analytics.css";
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
  return <div className="room">{children}</div>;
}
