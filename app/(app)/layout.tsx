import { SidebarLinks } from "@/app/(app)/_components/sidebar-links";
import { APP_NAME } from "@/config/app";
import { Suspense } from "react";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex">
      <aside>
        <p>{APP_NAME}</p>
        <nav aria-label="Main">
          <Suspense fallback={null}>
            <SidebarLinks />
          </Suspense>
        </nav>
      </aside>
      <main>{children}</main>
    </div>
  );
}
