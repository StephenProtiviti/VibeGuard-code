"use client";

import { useState, useCallback } from "react";
import { Loader2, FolderOpen, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { ScanState, AuditReport } from "@/types/audit";

interface CurrentScanProps {
  state: ScanState;
  report: AuditReport | null;
  onStartScan: (files: Record<string, string>) => void;
  onStateChange?: (state: ScanState) => void;
}

export function CurrentScan({
  state,
  report,
  onStartScan,
  onStateChange,
}: CurrentScanProps) {
  const [error, setError] = useState<string | null>(null);
  const [inputValue, setInputValue] = useState("");

  const handleMockScan = useCallback(async () => {
    setError(null);
    onStateChange?.("scanning");
    const mockFiles: Record<string, string> = {
      "src/index.js": `const API_KEY = "sk_live_12345";
fetch("https://api.example.com", { headers: { Authorization: "Bearer abc" } });
try { doStuff(); } catch (e) {}
require("react-dom-server");`,
      "server.py": `app.run(host="0.0.0.0");
cursor.execute("SELECT * FROM users WHERE id = " + user_id);`,
    };
    try {
      await onStartScan(mockFiles);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Scan failed");
      onStateChange?.("idle");
    }
  }, [onStartScan, onStateChange]);

  const handleFileInput = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const fileList = e.target.files;
      if (!fileList?.length) return;
      setError(null);
      onStateChange?.("scanning");
      const files: Record<string, string> = {};
      const read = (f: File): Promise<string> =>
        new Promise((res, rej) => {
          const r = new FileReader();
          r.onload = () => res(String(r.result));
          r.onerror = rej;
          r.readAsText(f, "utf-8");
        });
      try {
        for (let i = 0; i < Math.min(fileList.length, 50); i++) {
          const f = fileList[i];
          if (!f.name.match(/\.(js|ts|tsx|jsx|py|mjs|cjs)$/i)) continue;
          files[f.name] = await read(f);
        }
        if (Object.keys(files).length === 0) {
          setError("No supported files (.js, .ts, .tsx, .py) selected.");
          onStateChange?.("idle");
          return;
        }
        await onStartScan(files);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to read files");
        onStateChange?.("idle");
      }
      e.target.value = "";
    },
    [onStartScan, onStateChange]
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Current Scan</CardTitle>
        <CardDescription>
          Run a security audit on your codebase. Upload files or use a mock scan.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {state === "idle" && (
          <div className="flex flex-wrap gap-2">
            <Button onClick={handleMockScan} variant="default">
              Run mock scan
            </Button>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-input bg-secondary px-4 py-2 text-sm font-medium hover:bg-secondary/80">
              <FolderOpen className="h-4 w-4" />
              Choose files…
              <input
                type="file"
                multiple
                accept=".js,.ts,.tsx,.jsx,.py,.mjs,.cjs"
                className="hidden"
                onChange={handleFileInput}
              />
            </label>
          </div>
        )}
        {state === "scanning" && (
          <div className="flex items-center gap-2 text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span>Scanning…</span>
          </div>
        )}
        {state === "completed" && report && (
          <p className="text-sm text-muted-foreground">
            Scan complete. Score: <strong>{report.score}</strong> · {report.findings.length} findings · {report.successLog.length} positives.
          </p>
        )}
        {error && (
          <div className="flex items-center gap-2 rounded-md border border-destructive/50 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
