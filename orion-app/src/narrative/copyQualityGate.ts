export type CopyField = {
  id: string;
  text: string;
  maxChars?: number;
  language?: "id" | "ar" | "mixed";
};

export type CopyIssue = {
  id: string;
  code: "EMPTY_COPY" | "WHITESPACE" | "PLACEHOLDER" | "SUSPICIOUS_GLYPHS" | "OVERFLOW" | "DUPLICATE_ID" | "NON_NORMALIZED";
  message: string;
};

const PLACEHOLDERS = /(?:lorem ipsum|undefined|null|NaN|\[object Object\])/i;
const SUSPICIOUS_LATIN_RUN = /(?=.*[A-Z])(?=.*\\d)[A-Z0-9]{5,}/;
const ARABIC_BLOCK = /[\u0600-\u06FF]/;

export const validateCopyFields = (fields: CopyField[]): CopyIssue[] => {
  const issues: CopyIssue[] = [];
  const ids = new Set<string>();

  for (const field of fields) {
    if (ids.has(field.id)) issues.push({ id: field.id, code: "DUPLICATE_ID", message: "ID copy harus unik." });
    ids.add(field.id);
    const text = field.text;
    if (!text.trim()) {
      issues.push({ id: field.id, code: "EMPTY_COPY", message: "Teks kosong." });
      continue;
    }
    if (text !== text.trim() || / {2,}|\n{3,}/.test(text)) issues.push({ id: field.id, code: "WHITESPACE", message: "Periksa spasi awal/akhir atau spasi berulang." });
    if (PLACEHOLDERS.test(text)) issues.push({ id: field.id, code: "PLACEHOLDER", message: "Teks placeholder terdeteksi." });
    if (field.maxChars && Array.from(text).length > field.maxChars) issues.push({ id: field.id, code: "OVERFLOW", message: `Teks melewati batas ${field.maxChars} karakter.` });
    if (text !== text.normalize("NFC")) issues.push({ id: field.id, code: "NON_NORMALIZED", message: "Karakter Unicode belum dinormalisasi ke NFC." });
    const latinOnly = !ARABIC_BLOCK.test(text);
    const knownLongToken = /\b(ORION|INDONESIA|KOPASSUS|AKABRI|GERINDRA)\b/.test(text);
    if (field.language !== "ar" && latinOnly && SUSPICIOUS_LATIN_RUN.test(text) && !knownLongToken) {
      issues.push({ id: field.id, code: "SUSPICIOUS_GLYPHS", message: "Rangkaian huruf/angka panjang perlu diperiksa manual." });
    }
  }
  return issues;
};
