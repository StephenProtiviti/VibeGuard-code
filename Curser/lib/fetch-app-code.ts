/**
 * Fetches a public URL, parses HTML, and extracts script content for scanning.
 * Only allowlisted URLs are permitted.
 */

const ALLOWED_DEFAULT_MOCK_ORIGINS = [
  "https://liveness-flash-check.replit.app",
];

function isAllowedUrl(urlStr: string): boolean {
  try {
    const u = new URL(urlStr);
    const origin = u.origin;
    return ALLOWED_DEFAULT_MOCK_ORIGINS.some((o) => origin === o || u.href.startsWith(o + "/"));
  } catch {
    return false;
  }
}

function resolveScriptUrl(src: string, baseUrl: string): string {
  try {
    return new URL(src, baseUrl).href;
  } catch {
    return "";
  }
}

/** Extract inline script content and external script src from HTML string */
async function extractScripts(html: string, baseUrl: string): Promise<{ path: string; content: string }[]> {
  const files: { path: string; content: string }[] = [];
  const seenUrls = new Set<string>();

  // Inline: <script>...</script> (non-greedy, handle multiline)
  const inlineRegex = /<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi;
  let match: RegExpExecArray | null;
  let index = 0;
  while ((match = inlineRegex.exec(html)) !== null) {
    const content = match[1]?.trim() ?? "";
    if (content.length > 0) {
      files.push({ path: `inline-script-${index}.js`, content });
      index++;
    }
  }

  // External: <script src="...">
  const srcRegex = /<script[^>]+src\s*=\s*["']([^"']+)["'][^>]*>/gi;
  while ((match = srcRegex.exec(html)) !== null) {
    const src = match[1]?.trim() ?? "";
    if (!src || seenUrls.has(src)) continue;
    const absolute = resolveScriptUrl(src, baseUrl);
    if (!absolute || !isAllowedUrl(absolute)) continue;
    seenUrls.add(absolute);
    try {
      const res = await fetch(absolute, {
        headers: { "User-Agent": "VibeGuard-Scanner/1.0" },
      });
      if (!res.ok) continue;
      const text = await res.text();
      const name = absolute.split("/").pop()?.replace(/\?.*$/, "") || `script-${files.length}.js`;
      files.push({ path: name, content: text });
    } catch {
      // skip failed fetch
    }
  }

  return files;
}

/** Fetch HTML from URL and return script contents for scanning. */
export async function fetchAppCodeForScan(url: string): Promise<{ path: string; content: string }[]> {
  if (!isAllowedUrl(url)) {
    throw new Error("URL is not in the allowlist for default mock scan.");
  }
  const res = await fetch(url, {
    headers: { "User-Agent": "VibeGuard-Scanner/1.0" },
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch app: ${res.status}`);
  }
  const html = await res.text();
  const baseUrl = new URL(url).origin + "/";
  const scripts = await extractScripts(html, baseUrl);

  // Also include the HTML as a single file so we can scan inline patterns
  const htmlPath = "index.html";
  scripts.unshift({ path: htmlPath, content: html });

  return scripts;
}

export const DEFAULT_MOCK_SCAN_URL = "https://liveness-flash-check.replit.app";
