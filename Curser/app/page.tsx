import Link from "next/link";
import { Shield, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 bg-background p-8">
      <div className="flex items-center gap-3">
        <Shield className="h-10 w-10 text-primary" />
        <span className="text-2xl font-bold text-foreground">VibeGuard</span>
      </div>
      <p className="max-w-md text-center text-muted-foreground">
        Automated security auditor for AI-generated code. Catch secrets, insecure defaults, and vibe-code logic.
      </p>
      <Button asChild size="lg">
        <Link href="/scan" className="gap-2">
          Open dashboard
          <ArrowRight className="h-4 w-4" />
        </Link>
      </Button>
    </div>
  );
}
