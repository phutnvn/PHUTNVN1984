/**
 * Tập hợp các hàm kiểm tra và làm sạch dữ liệu đầu vào (Input Validation & Security).
 */

const DANGEROUS_EXTENSIONS = new Set([
  "EXE",
  "BAT",
  "CMD",
  "SH",
  "MSI",
  "DLL",
  "VBS",
  "VBE",
  "SCR",
  "PS1",
  "COM",
  "PIF",
  "CPL",
  "HTA",
  "REG",
  "JAR",
]);

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

/**
 * Kiểm tra URL an toàn (chỉ cho phép http://, https:// hoặc đường dẫn tương đối bắt đầu bằng /)
 * Ngăn chặn tấn công XSS dạng javascript:, data:, vbscript:
 */
export function isSafeUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function isDangerousFileExtension(ext: string): boolean {
  const clean = ext.trim().toUpperCase().replace(/^\./, "");
  return DANGEROUS_EXTENSIONS.has(clean);
}

export function sanitizeText(value: unknown, maxLength = 5000): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLength);
}

export function validateScore(score: unknown): { valid: boolean; value: number | null } {
  if (score === "" || score === null || score === undefined) {
    return { valid: true, value: null };
  }
  const num = typeof score === "number" ? score : parseFloat(String(score));
  if (isNaN(num) || num < 0 || num > 10) {
    return { valid: false, value: null };
  }
  return { valid: true, value: Math.round(num * 100) / 100 };
}
