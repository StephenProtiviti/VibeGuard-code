"use client";

import { CheckCircle2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { SuccessItem } from "@/lib/scanner/types";

interface SuccessLogProps {
  items: SuccessItem[];
  className?: string;
}

export function SuccessLog({ items, className }: SuccessLogProps) {
  if (items.length === 0) return null;

  return (
    <Card className={className}>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-lg">
          <CheckCircle2 className="h-5 w-5 text-success" />
          Success log
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="space-y-2">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex items-center gap-2 rounded-md bg-success/10 px-3 py-2 text-sm"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 text-success" />
              <span>{item.message}</span>
              {item.filePath && (
                <span className="ml-auto font-mono text-xs text-muted-foreground">
                  {item.filePath}
                </span>
              )}
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
