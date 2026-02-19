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
  files?: Record<string, string>;
  /** If true, fetch and scan the default app (liveness-flash-check.replit.app) instead of files. */
  useDefaultMock?: boolean;
  /** Optional URL to fetch and scan (allowlisted). Used when useDefaultMock is true or as override. */
  defaultMockUrl?: string;
}

export interface ScanApiResponse {
  success: true;
  report: AuditReport;
}

export interface ScanApiError {
  success: false;
  error: string;
}
