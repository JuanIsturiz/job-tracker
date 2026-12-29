import { APP_NAME } from "@/config/app";
import Link from "next/link";

const sidebarLinks = [
  { href: "/dashboard", label: "Home" },
  { href: "/jobs", label: "Jobs" },
];

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex">
      <aside>
        <p>{APP_NAME}</p>
        <nav aria-label="Main">
          <ul>
            {sidebarLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
      <main>{children}</main>
    </div>
  );
}
