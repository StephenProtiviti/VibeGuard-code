"use client";

import { Shield, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface SecurityScorecardProps {
  score: number;
  findingsCount: number;
  successCount: number;
  scannedFiles: number;
  className?: string;
}

function scoreColor(score: number): string {
  if (score >= 80) return "text-success";
  if (score >= 60) return "text-warning";
  return "text-destructive";
}

export function SecurityScorecard({
  score,
  findingsCount,
  successCount,
  scannedFiles,
  className,
}: SecurityScorecardProps) {
  return (
    <Card className={className}>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Shield className="h-5 w-5 text-primary" />
          Vibe Security Score
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-baseline gap-3">
          <span className={cn("text-4xl font-bold tabular-nums", scoreColor(score))}>
            {score}
          </span>
          <span className="text-muted-foreground">/ 100</span>
        </div>
        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <TrendingUp className="h-4 w-4" />
            {successCount} positive checks
          </span>
          <span>{findingsCount} findings</span>
          <span>{scannedFiles} files scanned</span>
        </div>
      </CardContent>
    </Card>
  );
}
