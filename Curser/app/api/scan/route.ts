import { NextResponse } from "next/server";
import { runScan } from "@/lib/scanner";
import { fetchAppCodeForScan, DEFAULT_MOCK_SCAN_URL } from "@/lib/fetch-app-code";
import type { ScanApiPayload, ScanApiResponse, ScanApiError } from "@/types/audit";

const MAX_FILES = 200;
const MAX_FILE_SIZE = 500_000; // bytes per file
const ALLOWED_EXT = [".js", ".ts", ".tsx", ".py", ".jsx", ".mjs", ".cjs", ".html"];

function isValidPath(p: string): boolean {
  if (p.includes("..") || p.startsWith("/") || /[\0<>]/.test(p)) return false;
  const ext = p.replace(/^.*\./, "").toLowerCase();
  return ALLOWED_EXT.some((e) => e.slice(1) === ext);
}

export async function POST(request: Request): Promise<NextResponse<ScanApiResponse | ScanApiError>> {
  try {
    const body = (await request.json()) as unknown;
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { success: false, error: "Invalid payload: expected { files?: Record<string, string>, useDefaultMock?: boolean }" },
        { status: 400 }
      );
    }

    const payload = body as ScanApiPayload;
    let files: { path: string; content: string }[] = [];

    if (payload.useDefaultMock || payload.defaultMockUrl) {
      const url = payload.defaultMockUrl || DEFAULT_MOCK_SCAN_URL;
      const fetched = await fetchAppCodeForScan(url);
      files = fetched.map((f) => ({ path: f.path, content: f.content }));
    } else if (payload.files && typeof payload.files === "object") {
      const filesObj = payload.files;
      const entries = Object.entries(filesObj);

      if (entries.length > MAX_FILES) {
        return NextResponse.json(
          { success: false, error: `Too many files (max ${MAX_FILES})` },
          { status: 400 }
        );
      }
      for (const [path, content] of entries) {
        if (typeof path !== "string" || typeof content !== "string") continue;
        if (!isValidPath(path)) continue;
        if (Buffer.byteLength(content, "utf8") > MAX_FILE_SIZE) continue;
        files.push({ path, content });
      }
    } else {
      return NextResponse.json(
        { success: false, error: "Missing payload: provide files or useDefaultMock: true" },
        { status: 400 }
      );
    }

    const report = runScan(files);
    return NextResponse.json({ success: true, report });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Scan failed";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
