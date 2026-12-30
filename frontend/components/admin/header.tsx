import Link from "next/link";
export function AdminHeader() {
  return (
    <header className="studio">
      <strong>
        NEXORA <span> / Portfolio studio</span>
      </strong>
      <Link href="/">View portfolio ↗</Link>
    </header>
  );
}
