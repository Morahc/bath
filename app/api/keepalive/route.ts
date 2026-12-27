import * as Sentry from "@sentry/nextjs";

import { createClient } from "@/utils/supabase/server";

// Called daily by Vercel Cron so the Supabase free-tier project never sees
// 7 days without database activity and gets paused.
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;

  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }

  const supabase = await createClient();
  const { error } = await supabase.from("categories").select("id").limit(1);

  if (error) {
    Sentry.captureException(error, {
      tags: {
        action: "keepalive",
        table: "categories",
      },
      extra: {
        errorCode: error.code,
        errorMessage: error.message,
      },
      level: "error",
    });
    return new Response("Keepalive query failed", { status: 500 });
  }

  return new Response("OK");
}
