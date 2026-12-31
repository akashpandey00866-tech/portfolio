import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { Find } from "../../../app/admin/local/tools";
import { adminLinks } from "./sidebar";
export function AdminHeader() {
  return (
    <header className="studio">
      <Find items={adminLinks} />
      <Link href="/" target="_blank">
        View portfolio <ExternalLink size={15} />
      </Link>
    </header>
  );
}
