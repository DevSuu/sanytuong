import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";
import {
  getIdeaPortalStatus,
  IdeaPortalMode,
  parseVietnamDateTimeIso,
  saveIdeaPortalConfig,
} from "@/lib/domain/idea-portal-service";

export const dynamic = "force-dynamic";

const ALLOWED_MODES = new Set<IdeaPortalMode>(["AUTO", "FORCE_OPEN", "FORCE_CLOSED"]);

export async function GET() {
  try {
    const session = await getServerSession();
    if (!session || !session.user) {
      return NextResponse.json({ error: "Chưa đăng nhập." }, { status: 401 });
    }
    if (session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Không có quyền quản trị." }, { status: 403 });
    }

    const status = await getIdeaPortalStatus();
    return NextResponse.json({
      ok: true,
      ...status,
    });
  } catch (error) {
    console.error("[AdminGetIdeaPortalConfigError]", error);
    return NextResponse.json(
      { error: "Đã xảy ra lỗi khi đọc cấu hình cổng nộp ý tưởng." },
      { status: 500 },
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session || !session.user) {
      return NextResponse.json({ error: "Chưa đăng nhập." }, { status: 401 });
    }
    if (session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Không có quyền quản trị." }, { status: 403 });
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Dữ liệu cập nhật không hợp lệ." },
        { status: 400 },
      );
    }

    const mode = body.mode as IdeaPortalMode | undefined;
    if (!mode || !ALLOWED_MODES.has(mode)) {
      return NextResponse.json(
        { error: "Chế độ cổng phải là AUTO, FORCE_OPEN hoặc FORCE_CLOSED." },
        { status: 400 },
      );
    }

    let deadlineIso: string | undefined;
    if (typeof body.deadlineDate === "string" && body.deadlineDate.trim().length > 0) {
      const parsedIso = parseVietnamDateTimeIso(
        body.deadlineDate,
        typeof body.deadlineTime === "string" ? body.deadlineTime : undefined,
      );
      if (!parsedIso) {
        return NextResponse.json(
          { error: "Ngày hoặc giờ hạn chót không hợp lệ (định dạng YYYY-MM-DD và HH:mm)." },
          { status: 400 },
        );
      }
      deadlineIso = parsedIso;
    }

    const closedMessage =
      body.closedMessage === null
        ? null
        : typeof body.closedMessage === "string"
        ? body.closedMessage.trim() || null
        : undefined;

    await saveIdeaPortalConfig({
      mode,
      ...(deadlineIso ? { deadlineIso } : {}),
      ...(closedMessage !== undefined ? { closedMessage } : {}),
    });

    const updatedStatus = await getIdeaPortalStatus();
    return NextResponse.json({
      ok: true,
      message: "Đã cập nhật cấu hình cổng tiếp nhận ý tưởng Vòng 1.",
      ...updatedStatus,
    });
  } catch (error) {
    console.error("[AdminUpdateIdeaPortalConfigError]", error);
    return NextResponse.json(
      { error: "Đã xảy ra lỗi khi cập nhật cấu hình cổng nộp ý tưởng." },
      { status: 500 },
    );
  }
}
