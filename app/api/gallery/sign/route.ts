import { NextResponse } from "next/server";
import { refreshPublishedMediaUrls } from "@/lib/gallery";
import { isSupabaseConfigured } from "@/lib/supabase/server";

type SignRequestBody = {
  kind?: unknown;
  ids?: unknown;
  forceRefresh?: unknown;
};

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Media service is not configured." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  let body: SignRequestBody;
  try {
    body = (await request.json()) as SignRequestBody;
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  const kind = body.kind === "photos" || body.kind === "videos" ? body.kind : null;
  const ids = Array.isArray(body.ids)
    ? body.ids.filter((value): value is string => typeof value === "string")
    : [];
  const forceRefresh = body.forceRefresh === true;

  if (!kind || ids.length === 0) {
    return NextResponse.json(
      { error: "Provide a media kind and at least one media identifier." },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  const { urls, error } = await refreshPublishedMediaUrls({
    kind,
    ids,
    forceRefresh,
  });

  if (error && Object.keys(urls).length === 0) {
    return NextResponse.json(
      { error: "Could not refresh signed media URLs.", urls },
      { status: 502, headers: { "Cache-Control": "no-store" } },
    );
  }

  return NextResponse.json(
    { urls },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}
