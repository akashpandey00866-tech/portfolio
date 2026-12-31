import { ThemeSwitch } from "./theme";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { Find } from "./editor-tools";
import { adminLinks } from "./sidebar";
export function AdminHeader() {
  return (
    <header className="studio">
      <Find items={adminLinks} />
      <ThemeSwitch />
      <Link href="/" target="_blank">
        View portfolio <ExternalLink size={15} />
      </Link>
    </header>
  );
}
