export interface NavLink {
  href: string;
  label: string;
}

export function getNavLinksForRole(role: string | undefined): NavLink[] {
  if (role === "USER") {
    return [
      { href: "/cari", label: "Cari RS" },
      { href: "/watchlist", label: "Watchlist" },
    ];
  }
  if (role === "ADMIN_RS") {
    return [{ href: "/dashboard", label: "Dashboard" }];
  }
  if (role === "SUPERADMIN") {
    return [{ href: "/approval", label: "Approval" }];
  }
  return [{ href: "/cari", label: "Cari RS" }];
}