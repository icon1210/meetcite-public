/** Which recordings the Upload page accepts, and how a picked file is named for the server. */

export const ACCEPTED = [".mp3", ".wav", ".m4a", ".mp4", ".webm"];
// MIME types as well as extensions, so phone file pickers offer audio from every app.
export const ACCEPT_ATTR = [
  ...ACCEPTED,
  "audio/mpeg",
  "audio/wav",
  "audio/x-wav",
  "audio/mp4",
  "audio/x-m4a",
  "audio/webm",
  "video/mp4",
  "video/webm",
].join(",");
const EXT_FOR_TYPE: Record<string, string> = {
  "audio/mpeg": ".mp3",
  "audio/mp3": ".mp3",
  "audio/wav": ".wav",
  "audio/x-wav": ".wav",
  "audio/wave": ".wav",
  "audio/mp4": ".m4a",
  "audio/x-m4a": ".m4a",
  "audio/m4a": ".m4a",
  "audio/aac": ".m4a",
  "video/mp4": ".mp4",
  "audio/webm": ".webm",
  "video/webm": ".webm",
};

/**
 * The file to upload, with an extension the server accepts. Phones sometimes hand over a picked
 * recording without one (e.g. "1000012345" from cloud storage); its MIME type still says what it is.
 */
export function normaliseUpload(f: File): File | null {
  const dot = f.name.lastIndexOf(".");
  const ext = dot > 0 ? f.name.slice(dot).toLowerCase() : "";
  if (ACCEPTED.includes(ext)) return f;
  const fromType = EXT_FOR_TYPE[f.type.split(";")[0].trim().toLowerCase()];
  if (!fromType || ext) return null; // a known-unsupported extension, or nothing to go on
  return new File([f], `${f.name}${fromType}`, { type: f.type, lastModified: f.lastModified });
}

export function formatSize(bytes: number): string {
  return bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
