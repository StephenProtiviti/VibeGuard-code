export type Severity = "critical" | "high" | "medium" | "low" | "info";

export type Category =
  | "secret_leak"
  | "hallucinated_package"
  | "insecure_ai_default"
  | "vibe_code_logic";

export interface Finding {
  id: string;
  category: Category;
  severity: Severity;
  filePath: string;
  message: string;
  snippet?: string;
  line?: number;
  /** Suggested fix (code block) for one-click fix */
  suggestedFix?: string;
  /** Rule identifier for grouping */
  ruleId: string;
}

export interface SuccessItem {
  id: string;
  message: string;
  filePath?: string;
}

export interface ScanInputFile {
  path: string;
  content: string;
}

export const SEVERITY_WEIGHT: Record<Severity, number> = {
  critical: 40,
  high: 25,
  medium: 15,
  low: 5,
  info: 2,
};

export const CATEGORY_LABELS: Record<Category, string> = {
  secret_leak: "Secret Leak",
  hallucinated_package: "Hallucinated Package",
  insecure_ai_default: "Insecure AI Default",
  vibe_code_logic: "Vibe-Code Logic",
};
