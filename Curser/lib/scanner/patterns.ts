/**
 * Regex and list-based rules for Python/JS/TS.
 * Used by scanner.ts to detect secrets, hallucinated packages, insecure defaults, vibe-code logic.
 */

export interface PatternRule {
  id: string;
  category: "secret_leak" | "hallucinated_package" | "insecure_ai_default" | "vibe_code_logic";
  severity: "critical" | "high" | "medium" | "low" | "info";
  /** Regex to run on file content (no global flag; we capture line by line or run with exec) */
  regex: RegExp;
  message: string;
  /** Optional: suggest replacement for one-click fix (use $1, $2 for groups) */
  suggestedFix?: string;
  /** File extension filter: .js, .ts, .tsx, .py, etc. Empty = all */
  extensions?: string[];
}

export interface ListRule {
  id: string;
  category: "hallucinated_package";
  severity: "medium" | "low" | "info";
  /** Substring or exact match for import/require names */
  patterns: string[];
  message: string;
  extensions?: string[];
}

// ----- Secret Leaks -----
const SECRET_KEY_REGEX =
  /(?:api[_-]?key|apikey|secret|password|passwd|token|auth|credential)\s*[:=]\s*["']([^"']{8,})["']/gi;
const ENV_FILE_IN_SOURCE = /\.env(\.local|\.prod|\.development)?\s*$/im;
const EXPOSED_TOKEN = /(?:bearer|authorization)\s*:\s*["'][^"']+["']/gi;

export const PATTERN_RULES: PatternRule[] = [
  {
    id: "hardcoded-secret",
    category: "secret_leak",
    severity: "critical",
    regex: SECRET_KEY_REGEX,
    message: "Hardcoded secret or API key detected",
    suggestedFix: "Replace with environment variable, e.g. process.env.API_KEY or os.environ.get('API_KEY')",
    extensions: [".js", ".ts", ".tsx", ".py"],
  },
  {
    id: "env-in-source",
    category: "secret_leak",
    severity: "high",
    regex: ENV_FILE_IN_SOURCE,
    message: ".env file committed or referenced in source",
    suggestedFix: "Add .env to .gitignore and use a .env.example with placeholder values only",
    extensions: [],
  },
  {
    id: "exposed-token",
    category: "secret_leak",
    severity: "critical",
    regex: EXPOSED_TOKEN,
    message: "Exposed Bearer or Authorization token in code",
    suggestedFix: "Use server-side session or env variable; never commit tokens",
    extensions: [".js", ".ts", ".tsx", ".py"],
  },
  // ----- Insecure AI Defaults -----
  {
    id: "eval-usage",
    category: "insecure_ai_default",
    severity: "critical",
    regex: /\beval\s*\(/,
    message: "eval() usage — arbitrary code execution risk",
    suggestedFix: "Use JSON.parse for data, or a safe expression parser; avoid eval()",
    extensions: [".js", ".ts", ".py"],
  },
  {
    id: "bind-all-interfaces",
    category: "insecure_ai_default",
    severity: "high",
    regex: /0\.0\.0\.0|listen\s*\(\s*["']?\d+["']?\s*,\s*["']?0\.0\.0\.0["']?\)/,
    message: "Binding to 0.0.0.0 exposes service to all interfaces",
    suggestedFix: "Bind to 127.0.0.1 in development; use a reverse proxy in production",
    extensions: [".js", ".ts", ".py"],
  },
  {
    id: "sql-concat",
    category: "insecure_ai_default",
    severity: "critical",
    regex: /(?:execute|query|raw)\s*\(\s*["'`].*?\$\{|["'`]\s*\+\s*|\.format\s*\(|%\s*\(|f["'].*SELECT|f["'].*INSERT|f["'].*UPDATE|f["'].*DELETE/i,
    message: "SQL query may be built via string concatenation — SQL injection risk",
    suggestedFix: "Use parameterized queries (e.g. ? placeholders, named params) only",
    extensions: [".js", ".ts", ".py"],
  },
  // ----- Vibe-Code Logic -----
  {
    id: "silent-catch",
    category: "vibe_code_logic",
    severity: "medium",
    regex: /catch\s*\([^)]*\)\s*\{\s*\}|except\s*:?\s*\n\s*(?:pass|\s*$)/,
    message: "Silent try-catch / except — errors are swallowed",
    suggestedFix: "Log the error and rethrow or handle explicitly; avoid empty catch blocks",
    extensions: [".js", ".ts", ".tsx", ".py"],
  },
  {
    id: "unvalidated-upload",
    category: "vibe_code_logic",
    severity: "high",
    regex: /(?:multer|upload|formidable|file\s*\(|request\.files?)\s*(?:\.|\[)/i,
    message: "File upload usage — ensure type/size validation and sanitization",
    suggestedFix: "Validate MIME type, size limits, and scan for malware; store outside web root",
    extensions: [".js", ".ts", ".tsx"],
  },
];

// Hallucinated packages: common AI typos or non-standard names
const HALLUCINATED_PACKAGES = [
  "react-dom-server",
  "axios-fetch",
  "lodash-es6",
  "express-middleware-auth",
  "fs-promise",
  "node-fetch-next",
  "uuid-v4",
  "date-fns-tz",
  "react-query-v3",
  "nextjs-router",
  "prisma-client",
  "openai-sdk",
  "tensorflow-js-node",
  "bcrypt-node",
  "jsonwebtoken-express",
  "multer-s3",
  "nodemailer-sendgrid",
  "dotenv-expand",
  "express-validator",
  "zod-express",
  "react-helmet-async",
  "framer-motion-3d",
];

const IMPORT_REGEX = /(?:import\s+.*\s+from\s+["']([^"']+)["']|require\s*\(\s*["']([^"']+)["']\))/g;

export function getHallucinatedImportRules(): ListRule[] {
  return [
    {
      id: "hallucinated-package",
      category: "hallucinated_package",
      severity: "medium",
      patterns: HALLUCINATED_PACKAGES,
      message: "Import may be a hallucinated or non-standard package name",
      extensions: [".js", ".ts", ".tsx"],
    },
  ];
}

export function getPositivePatterns(): { regex: RegExp; message: string }[] {
  return [
    { regex: /https:\/\//i, message: "HTTPS found" },
    { regex: /process\.env\.|os\.environ\.get|getenv/i, message: "Environment variable usage (no hardcoded secret)" },
    { regex: /parameterized|prepared|placeholder|\?\s*\)|:[\w]+\s*\)/i, message: "Parameterized query pattern" },
  ];
}
