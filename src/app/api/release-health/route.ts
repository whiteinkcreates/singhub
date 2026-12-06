import {NextResponse} from "next/server";

export const dynamic = "force-dynamic";

// Public, non-sensitive release identity. Never report a guessed commit.
export function GET() {
  const commit = process.env.VERCEL_GIT_COMMIT_SHA || "";
  const environment = process.env.VERCEL_ENV || "unknown";
  const known = /^[a-f0-9]{40}$/.test(commit);
  return NextResponse.json({commit:known?commit:null,environment},{
    status:known?200:503,
    headers:{"Cache-Control":"no-store, private","X-Robots-Tag":"noindex, nofollow"}
  });
}
