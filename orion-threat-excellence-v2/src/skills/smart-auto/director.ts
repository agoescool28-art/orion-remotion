import type { RhetoricalRole, VisualArchetype } from "./smartAutoSchema";
export function pickArchetype(
  role: RhetoricalRole,
  pool: Record<RhetoricalRole, VisualArchetype[]>,
  recentArchetypes: VisualArchetype[],
  memoryWindow = 3
): VisualArchetype {
  const candidates = pool[role];
  const recent = recentArchetypes.slice(-memoryWindow);

  // Pilih kandidat yang tidak muncul dalam window 3 adegan terakhir
  const fresh = candidates.find((a) => !recent.includes(a));
  if (fresh) return fresh;

  // Fallback: hindari yang persis sama dengan adegan tepat sebelumnya
  const last = recentArchetypes[recentArchetypes.length - 1];
  return candidates.find((a) => a !== last) ?? candidates[0];
}

export function applyGlossary(
  rawText: string,
  glossary: Record<string, string>
): string {
  return Object.entries(glossary).reduce((text, [wrong, right]) => {
    const regex = new RegExp(`\\b${wrong}\\b`, "gi");
    return text.replace(regex, right);
  }, rawText);
}
