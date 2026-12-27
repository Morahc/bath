import { type NextRequest } from "next/server"
import { updateSession } from "@/utils/supabase/proxy"

export async function proxy(request: NextRequest) {
  return await updateSession(request)
}

export const config = {
  // Only the dashboard uses sign-in. Public pages don't read the session, so
  // skipping the check there saves a Supabase call on every page view.
  matcher: ["/dashboard", "/dashboard/:path*"],
}