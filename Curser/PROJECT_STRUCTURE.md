# VibeGuard — Project Directory Map

```
vibeguard/
├── .cursor/
│   └── rules/
│       └── secure-by-design.mdc    # Secure-by-design project rule
│
├── app/
│   ├── layout.tsx                  # Root layout (dark theme, fonts)
│   ├── page.tsx                    # Landing / dashboard entry
│   ├── globals.css                 # Tailwind + CSS variables (dark theme)
│   ├── api/
│   │   └── scan/
│   │       └── route.ts            # POST /api/scan — runs scanner on payload
│   └── (dashboard)/
│       ├── layout.tsx             # Dashboard layout (sidebar + main)
│       └── scan/
│           └── page.tsx            # Current Scan view + report
│
├── components/
│   ├── ui/                         # Shadcn/UI (button, card, badge, etc.)
│   ├── dashboard/
│   │   ├── sidebar.tsx             # Project history, scan list
│   │   └── current-scan.tsx        # Scan controls + status (Idle/Scanning/Done)
│   ├── report/
│   │   ├── security-scorecard.tsx  # Vibe Security Score + metric
│   │   ├── success-log.tsx         # “What was done correctly” (e.g. HTTPS)
│   │   ├── vulnerability-detail.tsx # Severity, path, snippet
│   │   └── one-click-fix.tsx       # Fix code block + copy/apply
│   └── layout/
│       └── theme-provider.tsx      # Optional dark mode provider
│
├── lib/
│   ├── scanner.ts                  # Core SAST: orchestration, scoring
│   ├── scanner/
│   │   ├── patterns.ts             # Regex + pattern definitions
│   │   └── types.ts                # Finding, Severity, Category
│   └── utils.ts                    # Safe path/string helpers
│
├── types/
│   └── audit.ts                    # AuditReport, ScanState, API types
│
├── public/
├── package.json
├── tailwind.config.ts
├── tsconfig.json
├── next.config.js
├── components.json                 # Shadcn config
└── PROJECT_STRUCTURE.md            # This file
```

## Responsibilities

| Path | Responsibility |
|------|----------------|
| `lib/scanner.ts` | Run pattern checks (secrets, hallucinated packages, insecure defaults, vibe-code logic); aggregate findings; compute Vibe Security Score. |
| `lib/scanner/patterns.ts` | Regex and list-based rules for Python/JS/TS (keys, .env, eval, 0.0.0.0, silent try/catch, unvalidated uploads, etc.). |
| `app/api/scan/route.ts` | Accept path list + file contents (or repo path); call scanner; return `AuditReport`. |
| `components/report/*` | Render scorecard, success log, vulnerability list, one-click fix blocks. |
| `components/dashboard/*` | Sidebar (history), current scan state (Idle / Scanning / Completed). |

## Scan state (React)

- **Idle**: No scan running; user can start scan or pick project.
- **Scanning**: Scan in progress; show spinner/status.
- **Completed**: Show report (scorecard + success log + vulnerability details + one-click fixes).
