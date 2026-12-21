import { AKAL_SEHAT_COPY } from "./akalSehatCopy";
import { validateCopyFields } from "./copyQualityGate";

const REQUIRED_IDS = [
  "opening-question","opening-label","scene-02-title","quote-arabic-01","quote-id-01",
  "scene-03-title","activity-01","activity-01-detail","activity-02","activity-02-detail",
  "activity-03","activity-03-detail","scene-04-title","scene-04-key","scene-05-title",
  "quote-arabic-02","quote-id-02","scene-06-title","knowledge-01","knowledge-02",
  "knowledge-03","knowledge-04","scene-07-title","closing-01","closing-02","closing-03",
] as const;

export const validateAkalSehatEpisode07 = () => {
  const issues = validateCopyFields(AKAL_SEHAT_COPY);
  const ids = new Set(AKAL_SEHAT_COPY.map((item) => item.id));
  REQUIRED_IDS.forEach((id) => {
    if (!ids.has(id)) issues.push({ id, code: "EMPTY_COPY", message: "Required canonical copy is missing." });
  });
  if (AKAL_SEHAT_COPY.length !== REQUIRED_IDS.length) {
    issues.push({ id: "manifest", code: "DUPLICATE_ID", message: "Canonical copy manifest contains unexpected or duplicate fields." });
  }
  return { valid: issues.length === 0, issues, copyCount: AKAL_SEHAT_COPY.length, requiredCount: REQUIRED_IDS.length };
};
