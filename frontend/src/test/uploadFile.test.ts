import { describe, expect, it } from "vitest";
import { ACCEPT_ATTR, formatSize, normaliseUpload } from "@/lib/uploadFile";

const file = (name: string, type: string) => new File(["x"], name, { type });

describe("normaliseUpload", () => {
  it("keeps files that already have a supported extension", () => {
    const f = file("Board meeting.m4a", "audio/mp4");
    expect(normaliseUpload(f)).toBe(f);
    expect(normaliseUpload(file("CALL.MP3", ""))?.name).toBe("CALL.MP3");
  });

  it("adds the extension when a phone hands over a file without one", () => {
    expect(normaliseUpload(file("1000012345", "audio/mp4"))?.name).toBe("1000012345.m4a");
    expect(normaliseUpload(file("recording", "audio/mpeg"))?.name).toBe("recording.mp3");
    expect(normaliseUpload(file("clip", "video/webm;codecs=vp9"))?.name).toBe("clip.webm");
  });

  it("rejects unsupported files", () => {
    expect(normaliseUpload(file("voice-note.ogg", "audio/ogg"))).toBeNull();
    expect(normaliseUpload(file("notes.pdf", "application/pdf"))).toBeNull();
    expect(normaliseUpload(file("mystery", ""))).toBeNull();
  });
});

describe("upload picker", () => {
  it("lists MIME types as well as extensions, for phone file pickers", () => {
    expect(ACCEPT_ATTR).toContain(".m4a");
    expect(ACCEPT_ATTR).toContain("audio/mp4");
  });

  it("shows small files in KB", () => {
    expect(formatSize(31 * 1024)).toBe("31 KB");
    expect(formatSize(5 * 1024 * 1024)).toBe("5.0 MB");
  });
});
