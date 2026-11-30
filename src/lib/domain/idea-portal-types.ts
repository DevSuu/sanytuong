import { formatVietnamDate } from "@/lib/google-drive/poster-file-utils";

export type IdeaPortalMode = "AUTO" | "FORCE_OPEN" | "FORCE_CLOSED";

export const DEFAULT_IDEA_PORTAL_DEADLINE_ISO = "2026-11-30T23:59:59.999+07:00";

export interface IdeaPortalConfig {
  mode: IdeaPortalMode;
  deadlineIso: string;
  closedMessage: string | null;
  updatedAt?: string;
}

export const DEFAULT_IDEA_PORTAL_CONFIG: IdeaPortalConfig = {
  mode: "AUTO",
  deadlineIso: DEFAULT_IDEA_PORTAL_DEADLINE_ISO,
  closedMessage: null,
};

/**
 * Normalizes a partial or raw IdeaPortalConfig into a validated complete object.
 */
export function normalizeIdeaPortalConfig(
  raw?: Partial<IdeaPortalConfig> | null,
): IdeaPortalConfig {
  const mode: IdeaPortalMode =
    raw?.mode === "FORCE_OPEN" || raw?.mode === "FORCE_CLOSED"
      ? raw.mode
      : "AUTO";

  let deadlineIso = DEFAULT_IDEA_PORTAL_DEADLINE_ISO;
  if (typeof raw?.deadlineIso === "string" && raw.deadlineIso.trim().length > 0) {
    const parsed = new Date(raw.deadlineIso.trim());
    if (!Number.isNaN(parsed.getTime())) {
      deadlineIso = parsed.toISOString();
    }
  }

  const closedMessage =
    typeof raw?.closedMessage === "string" && raw.closedMessage.trim().length > 0
      ? raw.closedMessage.trim()
      : null;

  return {
    mode,
    deadlineIso,
    closedMessage,
    updatedAt: typeof raw?.updatedAt === "string" ? raw.updatedAt : undefined,
  };
}

/**
 * Evaluates whether the Round 1 idea submission portal is currently open at `nowEpochMs`.
 */
export function evaluateIdeaPortalOpen(
  config: IdeaPortalConfig,
  nowEpochMs: number,
): { isOpen: boolean; reasonMessage: string } {
  if (config.mode === "FORCE_OPEN") {
    return { isOpen: true, reasonMessage: "" };
  }

  if (config.mode === "FORCE_CLOSED") {
    return {
      isOpen: false,
      reasonMessage:
        config.closedMessage ||
        "Cổng tiếp nhận hồ sơ ý tưởng mới Vòng 1 hiện đã ngừng nhận hồ sơ theo thông báo của Ban Tổ chức.",
    };
  }

  const deadlineMs = new Date(config.deadlineIso).getTime();
  const effectiveDeadlineMs = Number.isNaN(deadlineMs)
    ? new Date(DEFAULT_IDEA_PORTAL_DEADLINE_ISO).getTime()
    : deadlineMs;

  if (nowEpochMs <= effectiveDeadlineMs) {
    return { isOpen: true, reasonMessage: "" };
  }

  const formattedDeadline = formatVietnamDate(config.deadlineIso) || "30/11/2026";
  return {
    isOpen: false,
    reasonMessage:
      config.closedMessage ||
      `Cổng tiếp nhận hồ sơ ý tưởng mới Vòng 1 đã chính thức khép lại sau 23:59 ngày ${formattedDeadline} theo Kế hoạch của Ban Tổ chức.`,
  };
}
