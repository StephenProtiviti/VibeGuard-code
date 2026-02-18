"use client";

import { useState } from "react";
import { Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";

interface OneClickFixProps {
  code: string;
  label?: string;
  filePath?: string;
}

export function OneClickFix({ code, label = "One-click fix", filePath }: OneClickFixProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="mt-3">
      <div className="mb-1 flex items-center justify-between">
        <span className="text-xs font-medium text-muted-foreground">{label}</span>
        <Button
          variant="ghost"
          size="sm"
          className="h-7 gap-1 text-xs"
          onClick={handleCopy}
        >
          {copied ? (
            <>
              <Check className="h-3 w-3" /> Copied
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" /> Copy
            </>
          )}
        </Button>
      </div>
      <pre className="overflow-x-auto rounded border border-border bg-card p-3 font-mono text-xs text-foreground">
        <code>{code}</code>
      </pre>
      {filePath && (
        <p className="mt-1 text-xs text-muted-foreground">Apply in: {filePath}</p>
      )}
    </div>
  );
}
