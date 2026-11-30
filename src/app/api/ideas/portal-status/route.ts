import { NextResponse } from "next/server";
import { getIdeaPortalStatus } from "@/lib/domain/idea-portal-service";

export const dynamic = "force-dynamic";

/**
 * GET /api/ideas/portal-status
 * Public endpoint returning whether Round 1 idea submission is currently open.
 */
export async function GET() {
  try {
    const status = await getIdeaPortalStatus();
    return NextResponse.json(
      {
        ok: true,
        ...status,
      },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
          "X-Content-Type-Options": "nosniff",
        },
      },
    );
  } catch (error) {
    console.error("[GetIdeaPortalStatusError]", error);
    return NextResponse.json(
      {
        ok: false,
        error: "Không thể kiểm tra trạng thái cổng nộp ý tưởng.",
      },
      { status: 500 },
    );
  }
}
