export type IdeaPortalMode = "AUTO" | "FORCE_OPEN" | "FORCE_CLOSED";

export const DEFAULT_IDEA_PORTAL_DEADLINE_ISO = "2026-12-01T12:00:00.000+07:00";

function getVietnamDateTimeParts(
  value?: string | Date | null,
): Record<string, string> | null {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Ho_Chi_Minh",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(date);
  const map: Record<string, string> = {};
  for (const p of parts) {
    if (p.type !== "literal") map[p.type] = p.value;
  }
  if (map.hour === "24") {
    map.hour = "00";
  }
  return map;
}

/**
 * Formats a deadline timestamp as "HH:mm ngày DD/MM/YYYY" in Asia/Ho_Chi_Minh timezone.
 */
export function formatVietnamIdeaDeadline(value?: string | Date | null): string {
  const map = getVietnamDateTimeParts(value);
  if (!map) return "";
  return `${map.hour || "00"}:${map.minute || "00"} ngày ${map.day || "01"}/${map.month || "01"}/${map.year || "1970"}`;
}

/**
 * Formats a Date/ISO string as "HH:mm" in Asia/Ho_Chi_Minh timezone for <input type="time">.
 */
export function formatVietnamTimeInput(value?: string | Date | null): string {
  const map = getVietnamDateTimeParts(value);
  if (!map) return "";
  return `${map.hour || "00"}:${map.minute || "00"}`;
}

/**
 * Parses a Vietnam-local YYYY-MM-DD date and optional HH:mm time into a UTC ISO string.
 * When timeInput is omitted or blank, defaults to "23:59" (with :59.999+07:00) for backward compatibility.
 */
export function parseVietnamDateTimeIso(
  dateInput?: string | null,
  timeInput?: string | null,
): string | null {
  if (!dateInput || typeof dateInput !== "string") return null;
  const trimmedDate = dateInput.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmedDate)) return null;

  const trimmedTime =
    typeof timeInput === "string" && timeInput.trim().length > 0
      ? timeInput.trim()
      : "23:59";
  if (!/^([01]\d|2[0-3]):([0-5]\d)$/.test(trimmedTime)) return null;

  const suffix = trimmedTime === "23:59" ? ":59.999+07:00" : ":00.000+07:00";
  const parsed = new Date(`${trimmedDate}T${trimmedTime}${suffix}`);
  if (Number.isNaN(parsed.getTime())) return null;

  const parts = getVietnamDateTimeParts(parsed);
  if (
    !parts ||
    `${parts.year}-${parts.month}-${parts.day}` !== trimmedDate
  ) {
    return null;
  }

  return parsed.toISOString();
}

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

  const formattedDeadline =
    formatVietnamIdeaDeadline(config.deadlineIso) || "12:00 ngày 01/12/2026";
  return {
    isOpen: false,
    reasonMessage:
      config.closedMessage ||
      `Cổng tiếp nhận hồ sơ ý tưởng mới Vòng 1 đã chính thức khép lại sau ${formattedDeadline} theo thông báo của Ban Tổ chức.`,
  };
}
