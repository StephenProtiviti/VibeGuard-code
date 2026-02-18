import { NextResponse } from "next/server";
import { runScan } from "@/lib/scanner";
import type { ScanApiPayload, ScanApiResponse, ScanApiError } from "@/types/audit";

const MAX_FILES = 200;
const MAX_FILE_SIZE = 500_000; // bytes per file
const ALLOWED_EXT = [".js", ".ts", ".tsx", ".py", ".jsx", ".mjs", ".cjs"];

function isValidPath(p: string): boolean {
  if (p.includes("..") || p.startsWith("/") || /[\0<>]/.test(p)) return false;
  const ext = p.replace(/^.*\./, "").toLowerCase();
  return ALLOWED_EXT.some((e) => e.slice(1) === ext);
}

export async function POST(request: Request): Promise<NextResponse<ScanApiResponse | ScanApiError>> {
  try {
    const body = (await request.json()) as unknown;
    if (!body || typeof body !== "object" || !("files" in body) || typeof (body as Record<string, unknown>).files !== "object") {
      return NextResponse.json(
        { success: false, error: "Missing or invalid payload: expected { files: Record<string, string> }" },
        { status: 400 }
      );
    }

    const filesObj = (body as ScanApiPayload).files;
    const entries = Object.entries(filesObj);

    if (entries.length > MAX_FILES) {
      return NextResponse.json(
        { success: false, error: `Too many files (max ${MAX_FILES})` },
        { status: 400 }
      );
    }

    const files: { path: string; content: string }[] = [];

    for (const [path, content] of entries) {
      if (typeof path !== "string" || typeof content !== "string") continue;
      if (!isValidPath(path)) continue;
      if (Buffer.byteLength(content, "utf8") > MAX_FILE_SIZE) continue;
      files.push({ path, content });
    }

    const report = runScan(files);
    return NextResponse.json({ success: true, report });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Scan failed";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
