import { draftMode } from "next/headers";
import { redirect } from "next/navigation";
import { NextResponse, type NextRequest } from "next/server";

// Opened by the Preview button of a post in the CMS (apps/cms/src/collections/Posts.ts).
// Turns on draft mode for this browser, so /blog/[slug] shows the latest draft.
export async function GET(request: NextRequest): Promise<NextResponse> {
  const secret = request.nextUrl.searchParams.get("secret");
  if (!process.env.PREVIEW_SECRET || secret !== process.env.PREVIEW_SECRET) {
    return NextResponse.json({ message: "Invalid secret" }, { status: 401 });
  }

  const slug = request.nextUrl.searchParams.get("slug");
  if (!slug) {
    return NextResponse.json({ message: 'Missing "slug" query param' }, { status: 400 });
  }

  (await draftMode()).enable();
  redirect(`/blog/${encodeURIComponent(slug)}`);
}
