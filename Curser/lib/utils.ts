import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Resolve path to canonical form and ensure it stays under allowed root.
 * Rejects paths with "..", absolute paths outside root, or control chars.
 */
export function resolveAndValidatePath(
  rawPath: string,
  allowedRoot: string
): string | null {
  const normalized = rawPath
    .replace(/\\/g, "/")
    .replace(/\0/g, "")
    .replace(/\.\./g, "");
  if (normalized !== rawPath.replace(/\\/g, "/")) return null;
  const resolved = `${allowedRoot}/${normalized}`.replace(/\/+/g, "/");
  if (!resolved.startsWith(allowedRoot + "/") && resolved !== allowedRoot)
    return null;
  return resolved;
}
