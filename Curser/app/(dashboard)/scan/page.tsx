"use client";

import { useState, useCallback } from "react";
import { CurrentScan } from "@/components/dashboard/current-scan";
import { SecurityScorecard } from "@/components/report/security-scorecard";
import { SuccessLog } from "@/components/report/success-log";
import { VulnerabilityDetail } from "@/components/report/vulnerability-detail";
import type { ScanState, AuditReport, ScanApiPayload } from "@/types/audit";

export default function ScanPage() {
  const [state, setState] = useState<ScanState>("idle");
  const [report, setReport] = useState<AuditReport | null>(null);

  const onStartScan = useCallback(async (payload: ScanApiPayload) => {
    setState("scanning");
    setReport(null);
    const res = await fetch("/api/scan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error ?? "Scan failed");
    if (!data.success || !data.report) throw new Error("Invalid response");
    setReport(data.report);
    setState("completed");
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Current Scan</h1>
        <p className="mt-1 text-muted-foreground">
          Connect your codebase and run a security audit.
        </p>
      </div>

      <CurrentScan
        state={state}
        report={report}
        onStartScan={onStartScan}
        onStateChange={setState}
      />

      {state === "completed" && report && (
        <>
          <SecurityScorecard
            score={report.score}
            findingsCount={report.findings.length}
            successCount={report.successLog.length}
            scannedFiles={report.scannedFiles}
          />
          <SuccessLog items={report.successLog} />
          <VulnerabilityDetail findings={report.findings} />
        </>
      )}
    </div>
  );
}
