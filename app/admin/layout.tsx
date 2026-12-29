import "./room.css";
export const metadata = {
  robots: { index: false, follow: false },
  title: "Command Center",
};
export const dynamic = "force-dynamic";
export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="room">{children}</div>;
}
