/**
 * Pure client-safe constants & helpers for Round 2 Poster web uploads.
 * Must NOT import any server modules so Turbopack client bundles remain pure.
 */

export const ALLOWED_POSTER_EXTENSIONS = [".pdf"] as const;

export const MAX_POSTER_FILE_SIZE_BYTES = 150 * 1024 * 1024; // 150 MB

// 768 KiB = 3 * 256 KiB (exact multiple of 256 KiB required by Google Drive Resumable API, and < 1 MB default Nginx limit)
export const POSTER_UPLOAD_CHUNK_SIZE = 3 * 256 * 1024; // 786,432 bytes

export function isValidPosterFileName(
  fileName: string,
  referenceCode: string,
): boolean {
  const cleanRef = (referenceCode || "").trim().toUpperCase();
  if (!cleanRef) return true;
  const cleanName = (fileName || "").trim().toUpperCase();
  if (!cleanName.endsWith(".PDF")) return false;
  if (!cleanName.startsWith(cleanRef)) return false;
  const nextChar = cleanName.charAt(cleanRef.length);
  return (
    nextChar === "." ||
    nextChar === "_" ||
    nextChar === "-" ||
    nextChar === " "
  );
}

export function buildStandardPosterFileName(
  originalFileName: string,
  mimeType: string,
  referenceCode: string,
):
  | { ok: true; targetFileName: string; resolvedMimeType: string; extension: string }
  | { ok: false; error: string } {
  const cleanRef = (referenceCode || "POSTER").trim();
  const trimmedOrig = (originalFileName || "").trim();
  const dotIdx = trimmedOrig.lastIndexOf(".");
  const ext = dotIdx >= 0 ? trimmedOrig.slice(dotIdx).toLowerCase() : "";
  const normalizedMime = (mimeType || "").trim().toLowerCase();

  const isPdf =
    ext === ".pdf" || (!ext && normalizedMime === "application/pdf");

  if (!isPdf) {
    return {
      ok: false,
      error:
        "Chỉ chấp nhận tệp Poster định dạng .PDF. Vui lòng chọn tệp .PDF (tối đa 150 MB).",
    };
  }

  return {
    ok: true,
    targetFileName: `${cleanRef}.pdf`,
    resolvedMimeType: "application/pdf",
    extension: ".pdf",
  };
}

export function formatPosterFileSize(bytes?: number | null): string {
  if (!bytes || bytes <= 0) return "0 KB";
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatVietnamDateTime(value?: string | Date | null): string {
  if (!value) return "";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Ho_Chi_Minh",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(date);
  const map: Record<string, string> = {};
  for (const p of parts) {
    if (p.type !== "literal") map[p.type] = p.value;
  }
  const hh = map.hour === "24" ? "00" : (map.hour || "00");
  return `${hh}:${map.minute || "00"}:${map.second || "00"} ${map.day || "01"}/${map.month || "01"}/${map.year || "1970"}`;
}

export function formatVietnamDate(value?: string | Date | null): string {
  if (!value) return "";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Ho_Chi_Minh",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).formatToParts(date);
  const map: Record<string, string> = {};
  for (const p of parts) {
    if (p.type !== "literal") map[p.type] = p.value;
  }
  return `${map.day || "01"}/${map.month || "01"}/${map.year || "1970"}`;
}

/**
 * Formats a Date/ISO string as YYYY-MM-DD in Asia/Ho_Chi_Minh timezone for <input type="date">.
 */
export function formatVietnamDateInput(value?: string | Date | null): string {
  if (!value) return "";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Ho_Chi_Minh",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).formatToParts(date);
  const map: Record<string, string> = {};
  for (const p of parts) {
    if (p.type !== "literal") map[p.type] = p.value;
  }
  return `${map.year || "1970"}-${map.month || "01"}-${map.day || "01"}`;
}

/**
 * Converts a YYYY-MM-DD string from <input type="date"> into ISO UTC representing 23:59:59.999+07:00.
 */
export function parseVietnamEndOfDayIso(dateInput?: string | null): string | null {
  if (!dateInput || typeof dateInput !== "string") return null;
  const trimmed = dateInput.trim();
  if (!trimmed) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    const d = new Date(`${trimmed}T23:59:59.999+07:00`);
    return Number.isNaN(d.getTime()) ? null : d.toISOString();
  }
  const parsed = new Date(trimmed);
  return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
}

/**
 * Checks whether a deadline has passed in Vietnam time.
 * Legacy dates saved at 00:00:00.000Z from <input type="date"> are treated as 23:59:59.999+07:00 of that date.
 */
export function isVietnamDeadlinePassed(deadline?: string | Date | null): boolean {
  if (!deadline) return false;
  const d = deadline instanceof Date ? deadline : new Date(deadline);
  if (Number.isNaN(d.getTime())) return false;
  const iso = d.toISOString();
  if (iso.endsWith("T00:00:00.000Z")) {
    const datePart = iso.slice(0, 10);
    const endOfDay = new Date(`${datePart}T23:59:59.999+07:00`);
    return Date.now() > endOfDay.getTime();
  }
  return Date.now() > d.getTime();
}
