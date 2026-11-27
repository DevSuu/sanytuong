import { getDb } from "@/lib/db";
import {
  TaskExtendedConfig,
  DEFAULT_SINGLE_WINNER_CONFIG,
  normalizeTaskConfig,
} from "./task-config-types";

export * from "./task-config-types";

export const TASK_CONFIG_PROBE_ID = 9010;

/**
 * Reads the map of task extended configs stored in PostgreSQL SystemProbe (ID 9010).
 */
export async function getTaskConfigMap(): Promise<Record<string, TaskExtendedConfig>> {
  const db = getDb();
  try {
    const row = await db.systemProbe.findUnique({
      where: { id: TASK_CONFIG_PROBE_ID },
    });
    if (!row?.label) return {};
    const parsed = JSON.parse(row.label);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
      return {};
    }

    const result: Record<string, TaskExtendedConfig> = {};
    for (const [taskId, rawCfg] of Object.entries(parsed)) {
      if (rawCfg && typeof rawCfg === "object" && !Array.isArray(rawCfg)) {
        result[taskId] = normalizeTaskConfig(rawCfg as Partial<TaskExtendedConfig>);
      }
    }
    return result;
  } catch {
    return {};
  }
}

async function saveTaskConfigMap(
  map: Record<string, TaskExtendedConfig>
): Promise<void> {
  const db = getDb();
  const payload = JSON.stringify(map);
  await db.systemProbe.upsert({
    where: { id: TASK_CONFIG_PROBE_ID },
    update: { label: payload },
    create: { id: TASK_CONFIG_PROBE_ID, label: payload },
  });
}

/**
 * Returns the extended configuration for a single task, defaulting to SINGLE_WINNER.
 */
export async function getTaskConfig(taskId: string): Promise<TaskExtendedConfig> {
  const map = await getTaskConfigMap();
  return map[taskId] || { ...DEFAULT_SINGLE_WINNER_CONFIG };
}

/**
 * Merges and persists extended configuration for a task.
 */
export async function setTaskConfig(
  taskId: string,
  patch: Partial<TaskExtendedConfig>
): Promise<TaskExtendedConfig> {
  const map = await getTaskConfigMap();
  const current = map[taskId] || DEFAULT_SINGLE_WINNER_CONFIG;

  const merged = normalizeTaskConfig({
    ...current,
    ...patch,
    updatedAt: new Date().toISOString(),
  });

  map[taskId] = merged;
  await saveTaskConfigMap(map);
  return merged;
}

/**
 * Removes the extended configuration entry when a task is permanently deleted.
 */
export async function deleteTaskConfig(taskId: string): Promise<void> {
  const map = await getTaskConfigMap();
  if (!(taskId in map)) return;
  delete map[taskId];
  await saveTaskConfigMap(map);
}
