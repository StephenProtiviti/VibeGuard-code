"use client";

import Link from "next/link";
import { Shield, History, Scan } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ScanHistoryItem } from "@/types/audit";

interface SidebarProps {
  history?: ScanHistoryItem[];
  className?: string;
}

export function Sidebar({ history = [], className }: SidebarProps) {
  return (
    <aside
      className={cn(
        "flex w-56 flex-col border-r border-border bg-card/50 p-4",
        className
      )}
    >
      <div className="mb-6 flex items-center gap-2">
        <Shield className="h-6 w-6 text-primary" />
        <span className="font-semibold text-foreground">VibeGuard</span>
      </div>
      <nav className="flex flex-col gap-1">
        <Link
          href="/scan"
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-foreground hover:bg-accent"
        >
          <Scan className="h-4 w-4" />
          Current Scan
        </Link>
        <div className="mt-4 flex items-center gap-2 px-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
          <History className="h-3.5 w-3.5" />
          Project history
        </div>
        {history.length === 0 ? (
          <p className="px-3 py-2 text-xs text-muted-foreground">
            No scans yet. Run a scan to see history here.
          </p>
        ) : (
          <ul className="space-y-0.5">
            {history.slice(0, 10).map((item) => (
              <li key={item.id}>
                <Link
                  href={`/scan?id=${item.id}`}
                  className="block rounded-lg px-3 py-2 text-xs text-muted-foreground hover:bg-accent hover:text-foreground"
                >
                  <span className="font-medium text-foreground">{item.label}</span>
                  <span className="ml-1">Score: {item.score}</span>
                  <span className="ml-1">· {item.findingsCount} findings</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </nav>
    </aside>
  );
}
