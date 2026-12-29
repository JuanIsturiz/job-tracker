import { SidebarLinks } from "@/app/(app)/_components/sidebar-links";
import { UserMenu } from "@/app/(app)/_components/user-menu";
import { APP_NAME } from "@/config/app";
import { Suspense } from "react";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex">
      <aside className="sticky top-0 flex h-screen flex-col">
        <p>{APP_NAME}</p>
        <nav aria-label="Main">
          <Suspense fallback={null}>
            <SidebarLinks />
          </Suspense>
        </nav>
        <div className="mt-auto">
          <Suspense fallback={<>Loading...</>}>
            <UserMenu />
          </Suspense>
        </div>
      </aside>
      <main>{children}</main>
    </div>
  );
}
