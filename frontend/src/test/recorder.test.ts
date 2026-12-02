import { afterEach, describe, expect, it, vi } from "vitest";
import { isMobileDevice, recordingExtension, recordingSupported } from "@/lib/useRecorder";

const UA = {
  androidChrome:
    "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36",
  iphone:
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1",
  ipadAsMac:
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15",
  windowsChrome:
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
};

const media = (display: boolean) => ({
  getUserMedia: vi.fn(),
  ...(display ? { getDisplayMedia: vi.fn() } : {}),
});

describe("isMobileDevice", () => {
  it("recognises phones and tablets", () => {
    expect(isMobileDevice({ userAgent: UA.androidChrome, maxTouchPoints: 5 })).toBe(true);
    expect(isMobileDevice({ userAgent: UA.iphone, maxTouchPoints: 5 })).toBe(true);
    // iPadOS reports a Mac user agent; touch support gives it away.
    expect(isMobileDevice({ userAgent: UA.ipadAsMac, maxTouchPoints: 5 })).toBe(true);
    expect(isMobileDevice({ userAgent: "", maxTouchPoints: 0, userAgentData: { mobile: true } })).toBe(true);
  });

  it("treats desktops as desktops", () => {
    expect(isMobileDevice({ userAgent: UA.windowsChrome, maxTouchPoints: 0 })).toBe(false);
    expect(isMobileDevice({ userAgent: UA.ipadAsMac, maxTouchPoints: 0 })).toBe(false); // a real Mac
  });
});

describe("recordingSupported", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("never offers screen audio on a phone, even when the browser exposes getDisplayMedia", () => {
    vi.stubGlobal("MediaRecorder", class {});
    const s = recordingSupported({ userAgent: UA.androidChrome, maxTouchPoints: 5, mediaDevices: media(true) });
    expect(s).toMatchObject({ ok: true, callAudio: false, mobile: true });
  });

  it("offers screen audio on a desktop browser that supports it", () => {
    vi.stubGlobal("MediaRecorder", class {});
    const s = recordingSupported({ userAgent: UA.windowsChrome, maxTouchPoints: 0, mediaDevices: media(true) });
    expect(s).toMatchObject({ ok: true, callAudio: true, mobile: false });
  });

  it("explains when the browser cannot record at all", () => {
    vi.stubGlobal("MediaRecorder", undefined);
    const s = recordingSupported({ userAgent: UA.iphone, maxTouchPoints: 5, mediaDevices: media(false) });
    expect(s.ok).toBe(false);
    expect(s.reason).toMatch(/cannot record audio/);
  });
});

describe("recordingExtension", () => {
  it("names Safari's MP4 audio .m4a and everything else .webm", () => {
    expect(recordingExtension("audio/mp4")).toBe("m4a");
    expect(recordingExtension("audio/mp4;codecs=mp4a.40.2")).toBe("m4a");
    expect(recordingExtension("audio/webm;codecs=opus")).toBe("webm");
    expect(recordingExtension("")).toBe("webm");
  });
});
