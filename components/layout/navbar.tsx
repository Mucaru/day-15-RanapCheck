import Link from "next/link";
import { Building2 } from "lucide-react";
import { auth } from "@/lib/auth";
import { NavbarClient } from "./navbar-client";
import { getNavLinksForRole } from "./nav-links";

export async function Navbar() {
  const session = await auth();
  const user = session?.user
    ? { name: session.user.name ?? "", email: session.user.email ?? "", role: session.user.role }
    : null;
  const links = getNavLinksForRole(user?.role);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur-sm">
      <div className="relative mx-auto flex max-w-5xl items-center justify-between px-6 py-3">
        <Link href="/" className="flex items-center gap-2 font-semibold text-foreground">
          <Building2 className="size-5 text-primary" />
          RanapCheck
        </Link>

        <NavbarClient links={links} user={user} />
      </div>
    </header>
  );
}