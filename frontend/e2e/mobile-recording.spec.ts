import { devices, expect, test, type Page } from "@playwright/test";

// Recording on phones (Android and iPhone screen sizes) with a fake microphone: the page must not offer
// screen audio, must record from the microphone, and the recording must upload and process.
const OUT = "test-results/screens";
test.use({ launchOptions: { args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"] } });
const fakeMic = { permissions: ["microphone"] };
// The device presets name their own browser; these tests run in Chromium with the device's screen and user agent.
const phone = (name: string) => {
  const options: Partial<(typeof devices)[string]> = { ...devices[name] };
  delete options.defaultBrowserType;
  return options;
};

async function signUp(page: Page, who: string) {
  await page.goto("/register");
  await page.getByLabel("Name").fill(who);
  await page.getByLabel("Email").fill(`${who.toLowerCase().replace(/\W/g, "")}-${Date.now()}@example.com`);
  await page.getByLabel("Password", { exact: true }).fill("a-long-password");
  await page.getByLabel("Confirm password").fill("a-long-password");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByRole("heading", { name: /your meetings/i })).toBeVisible();
}

async function recordOnPhone(page: Page, tag: string) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));

  await page.goto("/record");
  await expect(page.getByText("Record a meeting in the room with your phone's microphone")).toBeVisible();
  const boxes = page.locator("fieldset input[type=checkbox]");
  await expect(boxes.nth(0)).toBeDisabled(); // other participants (screen audio)
  await expect(boxes.nth(0)).not.toBeChecked();
  await expect(boxes.nth(1)).toBeChecked(); // microphone
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.screenshot({ path: `${OUT}/${tag}-1-record-page.png`, fullPage: true });

  await page.getByLabel("Meeting title").fill(`Phone test ${tag}`);
  await page.getByText("Everyone in this meeting has been told").click();
  await page.getByRole("button", { name: "Start recording" }).click();

  await expect(page.getByText(/^Recording ·/)).toBeVisible({ timeout: 10_000 });
  await page.waitForTimeout(4000);
  const level = await page.getByRole("progressbar", { name: "Sound level" }).getAttribute("aria-valuenow");
  await page.screenshot({ path: `${OUT}/${tag}-2-recording.png`, fullPage: true });
  await page.getByRole("button", { name: "Stop recording" }).click();

  await expect(page.getByText(/Recording finished/)).toBeVisible();
  const finished = await page.getByText(/Recording finished/).textContent();
  await page.screenshot({ path: `${OUT}/${tag}-3-finished.png`, fullPage: true });

  await page.getByRole("button", { name: "Upload and process" }).click();
  await expect(page.getByRole("tab", { name: /Summary/ })).toBeVisible({ timeout: 60_000 });
  await page.screenshot({ path: `${OUT}/${tag}-4-meeting.png` });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

  expect(Number(level)).toBeGreaterThan(0); // the microphone was actually heard
  expect(finished).toMatch(/Recording finished · 0:0\d · \d+ KB/);
  expect(errors).toEqual([]);
}

test.describe("Android phone (Pixel 7)", () => {
  test.use({ ...phone("Pixel 7"), ...fakeMic });
  test("records with the microphone", async ({ page }) => {
    await signUp(page, "Android Tester");
    await recordOnPhone(page, "android");
  });
});

test.describe("iPhone screen and user agent (in Chromium)", () => {
  test.use({ ...phone("iPhone 14"), ...fakeMic });
  test("records with the microphone", async ({ page }) => {
    await signUp(page, "iPhone Tester");
    await recordOnPhone(page, "iphone");
  });
});
