import type { Finding, SuccessItem } from "@/lib/scanner/types";

export type ScanState = "idle" | "scanning" | "completed";

export interface AuditReport {
  score: number;
  findings: Finding[];
  successLog: SuccessItem[];
  scannedFiles: number;
  timestamp: string;
}

export interface ScanHistoryItem {
  id: string;
  label: string;
  timestamp: string;
  score: number;
  findingsCount: number;
}

export interface ScanApiPayload {
  /** Map of file path -> content (UTF-8). Paths must be relative and validated. */
  files: Record<string, string>;
}

export interface ScanApiResponse {
  success: true;
  report: AuditReport;
}

export interface ScanApiError {
  success: false;
  error: string;
}
