"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, LogOut } from "lucide-react";
import { signOut } from "next-auth/react";
import { NavLink } from "./nav-links";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

interface NavbarClientProps {
  links: NavLink[];
  user: { name: string; email: string; role: string } | null;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function NavbarClient({ links, user }: NavbarClientProps) {
  const pathname = usePathname();

  return (
    <>
      {/* Desktop nav */}
      <nav className="hidden items-center gap-6 sm:flex">
        {links.map((link) => {
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "text-sm transition-colors hover:text-foreground",
                isActive
                  ? "font-semibold text-primary"
                  : "text-muted-foreground",
              )}
            >
              {link.label}
            </Link>
          );
        })}

        {!user && (
          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className={cn(buttonVariants({ size: "sm", variant: "outline" }))}
            >
              Masuk
            </Link>
            <Link href="/daftar" className={cn(buttonVariants({ size: "sm" }))}>
              Daftar
            </Link>
          </div>
        )}

        {user && (
          <DropdownMenu>
            <DropdownMenuTrigger className="flex size-8 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground outline-none ring-offset-background transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
              {getInitials(user.name)}
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuGroup>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col gap-0.5">
                    <p className="truncate text-sm font-medium leading-none">
                      {user.name}
                    </p>
                    <p className="truncate text-xs leading-none text-muted-foreground">
                      {user.email}
                    </p>
                  </div>
                </DropdownMenuLabel>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="cursor-pointer text-destructive focus:bg-destructive/10 focus:text-destructive"
                onClick={() => signOut({ callbackUrl: "/login" })}
              >
                <LogOut className="mr-2 size-4" />
                Keluar
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </nav>

      {/* Mobile: Sheet drawer */}
      <Sheet>
        <SheetTrigger className="flex size-9 items-center justify-center rounded-md text-foreground sm:hidden">
          <Menu className="size-5" />
        </SheetTrigger>
        <SheetContent side="right" className="w-72">
          <SheetHeader>
            <SheetTitle className="text-left">
              {user ? user.name : "Menu"}
            </SheetTitle>
            {user && (
              <p className="text-left text-xs text-muted-foreground">
                {user.email}
              </p>
            )}
          </SheetHeader>

          <div className="mt-4 flex flex-col gap-1 px-4">
            {links.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "rounded-md px-2 py-2 text-sm",
                    isActive
                      ? "bg-primary/10 font-semibold text-primary"
                      : "text-foreground hover:bg-muted",
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          <div className="mt-3 border-t border-border px-4 pt-3">
            {!user ? (
              <div className="flex flex-col gap-2">
                <Link
                  href="/login"
                  className={cn(
                    buttonVariants({ size: "sm", variant: "outline" }),
                    "w-full",
                  )}
                >
                  Masuk
                </Link>
                <Link
                  href="/daftar"
                  className={cn(buttonVariants({ size: "sm" }), "w-full")}
                >
                  Daftar
                </Link>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/login" })}
                className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-sm text-destructive hover:bg-destructive/5"
              >
                <LogOut className="size-4" />
                Keluar
              </button>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
