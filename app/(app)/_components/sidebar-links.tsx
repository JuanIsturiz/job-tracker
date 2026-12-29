"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const sidebarLinks = [
  { href: "/dashboard", label: "Home" },
  { href: "/jobs", label: "Jobs" },
];

export function SidebarLinks() {
  const pathname = usePathname();

  return (
    <ul>
      {sidebarLinks.map((link) => {
        const isCurrent =
          pathname === link.href || pathname.startsWith(`${link.href}/`);
        return (
          <li key={link.href}>
            <Link
              href={link.href}
              aria-current={isCurrent ? "page" : undefined}
              className={isCurrent ? "font-bold" : undefined}
            >
              {link.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
