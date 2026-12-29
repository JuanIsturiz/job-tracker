import { SignOutForm } from "@/app/(auth)/_components/sign-out-form";
import { requireUser } from "@/lib/auth/require-user";

export async function UserMenu() {
  const user = await requireUser();
  const name = user.email ?? "Unknown user";

  return (
    <div>
      <button type="button" popoverTarget="user-menu">
        <span aria-hidden="true">{name.charAt(0).toUpperCase()}</span> {name}
      </button>
      <div
        id="user-menu"
        popover="auto"
        className="border p-2 [position-area:top_span-right]"
      >
        <SignOutForm />
      </div>
    </div>
  );
}
