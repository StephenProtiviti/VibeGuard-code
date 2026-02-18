import type { Finding, SuccessItem, ScanInputFile } from "./scanner/types";
import {
  PATTERN_RULES,
  getHallucinatedImportRules,
  getPositivePatterns,
} from "./scanner/patterns";
import { SEVERITY_WEIGHT } from "./scanner/types";

const MAX_SCORE = 100;
const DEDUCT_PER_FINDING = 8; // rough deduction per finding (weighted in reality)

function generateId(): string {
  return `fnd-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function extMatches(path: string, extensions?: string[]): boolean {
  if (!extensions?.length) return true;
  const ext = path.replace(/^.*\./, "").toLowerCase();
  return extensions.some((e) => e.toLowerCase().replace(/^\./, "") === ext);
}

function runPatternRules(files: ScanInputFile[]): Finding[] {
  const findings: Finding[] = [];

  for (const file of files) {
    const lines = file.content.split("\n");

    for (const rule of PATTERN_RULES) {
      if (!extMatches(file.path, rule.extensions)) continue;

      const regex = new RegExp(rule.regex.source, rule.regex.flags);
      let match: RegExpExecArray | null;
      regex.lastIndex = 0;

      while ((match = regex.exec(file.content)) !== null) {
        const lineNum = file.content.slice(0, match.index).split("\n").length;
        const lineContent = lines[lineNum - 1]?.trim() ?? "";
        findings.push({
          id: generateId(),
          category: rule.category,
          severity: rule.severity,
          filePath: file.path,
          message: rule.message,
          snippet: lineContent.slice(0, 120),
          line: lineNum,
          suggestedFix: rule.suggestedFix,
          ruleId: rule.id,
        });
      }
    }
  }

  return findings;
}

function runHallucinatedPackageRules(files: ScanInputFile[]): Finding[] {
  const findings: Finding[] = [];
  const listRules = getHallucinatedImportRules();

  for (const file of files) {
    for (const rule of listRules) {
      if (!extMatches(file.path, rule.extensions)) continue;

      const importRegex = /(?:import\s+.*\s+from\s+["']([^"']+)["']|require\s*\(\s*["']([^"']+)["']\))/g;
      let match: RegExpExecArray | null;

      while ((match = importRegex.exec(file.content)) !== null) {
        const pkg = (match[1] ?? match[2] ?? "").trim();
        const baseName = pkg.split("/")[0];
        if (rule.patterns.some((pat) => baseName.includes(pat) || pat.includes(baseName))) {
          const lineNum = file.content.slice(0, match.index).split("\n").length;
          findings.push({
            id: generateId(),
            category: rule.category,
            severity: rule.severity,
            filePath: file.path,
            message: rule.message,
            snippet: match[0].slice(0, 100),
            line: lineNum,
            suggestedFix: `Verify package name on npm/pypi; use correct package (e.g. "${baseName}" may be wrong).`,
            ruleId: rule.id,
          });
        }
      }
    }
  }

  return findings;
}

function runPositiveChecks(files: ScanInputFile[]): SuccessItem[] {
  const seen = new Set<string>();
  const success: SuccessItem[] = [];

  for (const file of files) {
    for (const { regex, message } of getPositivePatterns()) {
      const key = `${file.path}:${message}`;
      if (seen.has(key)) continue;
      const r = new RegExp(regex.source, regex.flags);
      if (r.test(file.content)) {
        seen.add(key);
        success.push({ id: generateId(), message, filePath: file.path });
      }
    }
  }

  return success;
}

/**
 * Compute Vibe Security Score (0–100) from findings.
 * Higher severity = more deduction; successes add a small bonus cap.
 */
function computeScore(findings: Finding[], successCount: number): number {
  let deduct = 0;
  for (const f of findings) {
    deduct += Math.min(SEVERITY_WEIGHT[f.severity], 25);
  }
  const raw = MAX_SCORE - Math.min(deduct, MAX_SCORE);
  const bonus = Math.min(successCount * 2, 10);
  return Math.min(100, Math.max(0, Math.round(raw + bonus)));
}

export interface AuditReport {
  score: number;
  findings: Finding[];
  successLog: SuccessItem[];
  scannedFiles: number;
  timestamp: string;
}

export function runScan(files: ScanInputFile[]): AuditReport {
  const patternFindings = runPatternRules(files);
  const hallucinatedFindings = runHallucinatedPackageRules(files);
  const findings = [...patternFindings, ...hallucinatedFindings];
  const successLog = runPositiveChecks(files);
  const score = computeScore(findings, successLog.length);

  return {
    score,
    findings,
    successLog,
    scannedFiles: files.length,
    timestamp: new Date().toISOString(),
  };
}
