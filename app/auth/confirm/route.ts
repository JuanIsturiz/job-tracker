import { type NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { EmailOtpType } from "@supabase/supabase-js";

const VALID_TYPES = [
  "signup",
  "invite",
  "magiclink",
  "recovery",
  "email_change",
  "email",
] as const satisfies readonly EmailOtpType[];

function isEmailOtpType(value: string): value is EmailOtpType {
  return (VALID_TYPES as readonly string[]).includes(value);
}

export async function GET(request: NextRequest) {
  const tokenHash = request.nextUrl.searchParams.get("token_hash");
  const type = request.nextUrl.searchParams.get("type");
  if (!tokenHash || !type || !isEmailOtpType(type))
    return NextResponse.redirect(new URL("/auth/error", request.url));
  const supabase = await createClient();
  const res = await supabase.auth.verifyOtp({
    type,
    token_hash: tokenHash,
  });

  if (res.error)
    return NextResponse.redirect(new URL("/auth/error", request.url));
  return NextResponse.redirect(new URL("/dashboard", request.url));
}
