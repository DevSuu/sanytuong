import { APPLICATION_STATUS_LABELS, TaskApplicationStatus } from "./task-state-machine";

export type TaskMode = "SINGLE_WINNER" | "COMPETITION_SCREENING";

export interface TaskExtendedConfig {
  mode: TaskMode;
  allowIndividual: boolean;
  requireAdvisor: boolean;
  tracks: string[];
  externalUrl: string | null;
  submissionGuide: string | null;
  badgeLabel: string | null;
  updatedAt?: string;
}

export interface TaskSubmissionMeta {
  initiativeTitle: string | null;
  selectedTrack: string | null;
  attachmentUrl: string | null;
}

export const DEFAULT_SINGLE_WINNER_CONFIG: TaskExtendedConfig = {
  mode: "SINGLE_WINNER",
  allowIndividual: false,
  requireAdvisor: true,
  tracks: [],
  externalUrl: null,
  submissionGuide: null,
  badgeLabel: null,
};

export const DEFAULT_COMPETITION_CONFIG: TaskExtendedConfig = {
  mode: "COMPETITION_SCREENING",
  allowIndividual: true,
  requireAdvisor: false,
  tracks: [],
  externalUrl: null,
  submissionGuide: null,
  badgeLabel: "Sơ tuyển Cuộc thi",
};

/**
 * Normalizes a partial or raw task config object into a complete TaskExtendedConfig.
 */
export function normalizeTaskConfig(
  raw?: Partial<TaskExtendedConfig> | null
): TaskExtendedConfig {
  const mode: TaskMode =
    raw?.mode === "COMPETITION_SCREENING"
      ? "COMPETITION_SCREENING"
      : "SINGLE_WINNER";

  const defaults =
    mode === "COMPETITION_SCREENING"
      ? DEFAULT_COMPETITION_CONFIG
      : DEFAULT_SINGLE_WINNER_CONFIG;

  const tracks = Array.isArray(raw?.tracks)
    ? Array.from(
        new Set(
          raw.tracks
            .map((t) => (typeof t === "string" ? t.trim() : ""))
            .filter(Boolean)
        )
      )
    : [];

  const cleanStr = (val?: string | null): string | null => {
    if (typeof val !== "string") return null;
    const trimmed = val.trim();
    return trimmed.length > 0 ? trimmed : null;
  };

  return {
    mode,
    allowIndividual:
      typeof raw?.allowIndividual === "boolean"
        ? raw.allowIndividual
        : defaults.allowIndividual,
    requireAdvisor:
      typeof raw?.requireAdvisor === "boolean"
        ? raw.requireAdvisor
        : defaults.requireAdvisor,
    tracks,
    externalUrl: normalizeHttpUrl(raw?.externalUrl),
    submissionGuide: cleanStr(raw?.submissionGuide),
    badgeLabel: cleanStr(raw?.badgeLabel) ?? defaults.badgeLabel,
    updatedAt: typeof raw?.updatedAt === "string" ? raw.updatedAt : undefined,
  };
}

/**
 * Normalizes a URL string by trimming whitespace and prepending https:// when scheme is missing.
 */
export function normalizeHttpUrl(val?: string | null): string | null {
  if (typeof val !== "string") return null;
  const trimmed = val.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.startsWith("//")) return `https:${trimmed}`;
  return `https://${trimmed}`;
}

/**
 * Checks whether a normalized optional URL is valid (empty or valid http/https domain without whitespace).
 */
export function isValidOptionalHttpUrl(val?: string | null): boolean {
  const normalized = normalizeHttpUrl(val);
  if (!normalized) return true;
  if (/\s/.test(normalized)) return false;
  try {
    const parsed = new URL(normalized);
    return (
      (parsed.protocol === "http:" || parsed.protocol === "https:") &&
      (parsed.hostname === "localhost" || parsed.hostname.includes("."))
    );
  } catch {
    return false;
  }
}

/**
 * Builds the JSON metadata payload stored inside TaskApplicationHistory.metadata.
 */
export function buildSubmissionMetaPayload(input: {
  initiativeTitle?: string | null;
  selectedTrack?: string | null;
  attachmentUrl?: string | null;
}): {
  hasSubmissionMeta: true;
  initiativeTitle: string | null;
  selectedTrack: string | null;
  attachmentUrl: string | null;
} {
  const cleanStr = (val?: string | null): string | null => {
    if (typeof val !== "string") return null;
    const trimmed = val.trim();
    return trimmed.length > 0 ? trimmed : null;
  };

  return {
    hasSubmissionMeta: true,
    initiativeTitle: cleanStr(input.initiativeTitle),
    selectedTrack: cleanStr(input.selectedTrack),
    attachmentUrl: normalizeHttpUrl(input.attachmentUrl),
  };
}

/**
 * Extracts extended application submission metadata from TaskApplicationHistory
 * sorted descending by createdAt (newest first).
 */
export function extractSubmissionMetaFromHistory(
  history?: Array<{ metadata?: unknown }> | null
): TaskSubmissionMeta {
  if (!Array.isArray(history) || history.length === 0) {
    return {
      initiativeTitle: null,
      selectedTrack: null,
      attachmentUrl: null,
    };
  }

  for (const entry of history) {
    const meta = entry?.metadata;
    if (!meta || typeof meta !== "object" || Array.isArray(meta)) continue;
    const record = meta as Record<string, unknown>;

    if (
      record.hasSubmissionMeta === true ||
      "initiativeTitle" in record ||
      "selectedTrack" in record ||
      "attachmentUrl" in record
    ) {
      const cleanStr = (val: unknown): string | null => {
        if (typeof val !== "string") return null;
        const trimmed = val.trim();
        return trimmed.length > 0 ? trimmed : null;
      };

      return {
        initiativeTitle: cleanStr(record.initiativeTitle),
        selectedTrack: cleanStr(record.selectedTrack),
        attachmentUrl: cleanStr(record.attachmentUrl),
      };
    }
  }

  return {
    initiativeTitle: null,
    selectedTrack: null,
    attachmentUrl: null,
  };
}

/**
 * Returns localized status label for an application, adapted by TaskMode.
 */
export function getApplicationStatusLabel(
  status: string,
  mode: TaskMode = "SINGLE_WINNER"
): string {
  if (mode === "COMPETITION_SCREENING") {
    if (status === "SELECTED") return "Đạt sơ tuyển (Cử dự thi)";
    if (status === "NOT_SELECTED") return "Chưa đạt sơ tuyển";
  }
  return (
    APPLICATION_STATUS_LABELS[status as TaskApplicationStatus] || status
  );
}
