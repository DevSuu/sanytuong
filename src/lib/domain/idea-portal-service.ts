import { getDb } from "@/lib/db";
import {
  DEFAULT_IDEA_PORTAL_CONFIG,
  IdeaPortalConfig,
  evaluateIdeaPortalOpen,
  normalizeIdeaPortalConfig,
} from "./idea-portal-types";

export * from "./idea-portal-types";

export const IDEA_PORTAL_CONFIG_PROBE_ID = 9015;

/**
 * Reads the Round 1 Idea Portal configuration from PostgreSQL SystemProbe (ID 9015).
 */
export async function getIdeaPortalConfig(): Promise<IdeaPortalConfig> {
  const db = getDb();
  try {
    const row = await db.systemProbe.findUnique({
      where: { id: IDEA_PORTAL_CONFIG_PROBE_ID },
    });
    if (!row?.label) {
      return { ...DEFAULT_IDEA_PORTAL_CONFIG };
    }
    const parsed = JSON.parse(row.label);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return { ...DEFAULT_IDEA_PORTAL_CONFIG };
    }
    return normalizeIdeaPortalConfig(parsed as Partial<IdeaPortalConfig>);
  } catch {
    return { ...DEFAULT_IDEA_PORTAL_CONFIG };
  }
}

/**
 * Persists updates to the Round 1 Idea Portal configuration in PostgreSQL SystemProbe (ID 9015).
 */
export async function saveIdeaPortalConfig(
  patch: Partial<IdeaPortalConfig>,
): Promise<IdeaPortalConfig> {
  const db = getDb();
  const current = await getIdeaPortalConfig();
  const merged = normalizeIdeaPortalConfig({
    ...current,
    ...patch,
    updatedAt: new Date().toISOString(),
  });

  const payload = JSON.stringify(merged);
  await db.systemProbe.upsert({
    where: { id: IDEA_PORTAL_CONFIG_PROBE_ID },
    update: { label: payload },
    create: { id: IDEA_PORTAL_CONFIG_PROBE_ID, label: payload },
  });

  return merged;
}

/**
 * Computes the authoritative server-side open/closed status of the Round 1 Idea Portal.
 */
export async function getIdeaPortalStatus(): Promise<{
  config: IdeaPortalConfig;
  isOpen: boolean;
  reasonMessage: string;
  serverTimeIso: string;
}> {
  const config = await getIdeaPortalConfig();
  const nowMs = Date.now();
  const evaluated = evaluateIdeaPortalOpen(config, nowMs);
  return {
    config,
    isOpen: evaluated.isOpen,
    reasonMessage: evaluated.reasonMessage,
    serverTimeIso: new Date(nowMs).toISOString(),
  };
}
