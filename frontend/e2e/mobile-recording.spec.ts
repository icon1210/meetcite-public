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

// Every way to reach recording works on a phone, and the header fits on the narrowest phones.
for (const [label, size] of [
  ["320 px phone", { width: 320, height: 640 }],
  ["Pixel 7", devices["Pixel 7"].viewport],
] as const) {
  test.describe(`Record buttons on a ${label}`, () => {
    test.use({ ...phone("Pixel 7"), viewport: size });
    test("the header Record icon and the home page Record button open the Record page", async ({ page }) => {
      await signUp(page, `Buttons ${label}`);
      const header = page.getByRole("navigation", { name: "Main" });
      const headerRecord = header.getByRole("link", { name: "Record" });

      // The header fits, and its Record and Upload icons are a comfortable size to tap.
      const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
      expect(await fits()).toBe(true);
      for (const name of ["Record", "Upload"]) {
        const box = await header.getByRole("link", { name }).boundingBox();
        expect(box && box.width >= 36 && box.height >= 36).toBe(true);
        expect(box && box.x + box.width <= size.width).toBe(true);
      }
      await page.screenshot({ path: `${OUT}/buttons-${size.width}-home.png` });

      // From the home page's big button.
      await page.getByRole("main").getByRole("link", { name: "Record" }).first().click();
      await expect(page).toHaveURL(/\/record$/);
      await expect(page.getByRole("heading", { name: "Record a meeting" })).toBeVisible();

      // From the header, on other pages.
      for (const path of ["/", "/upload"]) {
        await page.goto(path);
        await headerRecord.click();
        await expect(page).toHaveURL(/\/record$/);
        await expect(page.getByRole("heading", { name: "Record a meeting" })).toBeVisible();
      }
      await header.getByRole("link", { name: "Upload" }).click();
      await expect(page).toHaveURL(/\/upload$/);
      expect(await fits()).toBe(true);
    });
  });
}

test.describe("Upload on a phone", () => {
  test.use({ ...phone("Pixel 7") });
  test("the header Upload icon, the file picker, errors and the upload all work", async ({ page }) => {
    await signUp(page, "Upload Tester");
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Upload" }).click();
    await expect(page).toHaveURL(/\/upload$/);
    await expect(page.getByText("Choose a recording from your phone")).toBeVisible();

    // "Choose a file" opens the phone's file picker.
    const chooser = page.waitForEvent("filechooser");
    await page.getByRole("button", { name: "Choose a file" }).click();
    const picker = await chooser;

    // An unsupported file: the error appears beside the button, on screen.
    await picker.setFiles({ name: "voice-note.ogg", mimeType: "audio/ogg", buffer: Buffer.from("OggS") });
    const alert = page.locator("form [role=alert]");
    await expect(alert).toContainText("isn't supported");
    await expect(alert).toBeInViewport();

    // A recording handed over without an extension, as some phones do, is accepted and named.
    const again = page.waitForEvent("filechooser");
    await page.getByRole("button", { name: "Choose a file" }).click();
    await (await again).setFiles({ name: "1000012345", mimeType: "audio/mp4", buffer: Buffer.from("ID3 sample") });
    await expect(page.getByText("1000012345.m4a")).toBeVisible();
    await expect(page.getByText("1 KB")).toBeVisible();
    await expect(page.getByLabel("Meeting title")).toHaveValue("1000012345");
    await page.getByLabel("Meeting title").fill("Phone upload");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await page.screenshot({ path: `${OUT}/upload-phone.png`, fullPage: true });

    await page.getByRole("button", { name: "Upload and process" }).click();
    await expect(page.getByRole("tab", { name: /Summary/ })).toBeVisible({ timeout: 60_000 });
    await expect(page.getByRole("heading", { name: "Phone upload" })).toBeVisible();
  });
});

test.describe("Every screen on a phone", () => {
  test.use({ ...phone("Pixel 7") });
  test("no page errors, no sideways scrolling, every meeting tab opens", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(`${page.url()}: ${e.message}`));
    page.on("console", (m) => m.type() === "error" && errors.push(`${page.url()}: ${m.text()}`));
    const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
    const wide: string[] = [];

    await page.goto("/welcome");
    if (!(await fits())) wide.push("landing");
    await signUp(page, "Sweep Tester");

    // A series with one meeting, so the series page and memory tab have content.
    await page.getByRole("button", { name: "New series" }).click();
    await page.getByLabel("New series name").fill("Weekly sync");
    await page.getByRole("button", { name: "Create", exact: true }).click();
    await page.getByRole("link", { name: "Add a meeting" }).click();
    await page.locator('input[type="file"][accept^=".mp3"]').setInputFiles({
      name: "sync.mp3",
      mimeType: "audio/mpeg",
      buffer: Buffer.from("ID3 sample"),
    });
    await page.getByLabel("Agenda (optional)").fill("Launch date\nBudget");
    await page.getByRole("button", { name: "Upload and process" }).click();
    await expect(page.getByRole("tab", { name: /Summary/ })).toBeVisible({ timeout: 60_000 });
    const meetingUrl = page.url();

    const tabs = page.getByRole("tab");
    const count = await tabs.count();
    for (let i = 0; i < count; i++) {
      const tab = tabs.nth(i);
      const name = (await tab.textContent())?.trim() ?? `tab ${i}`;
      await tab.scrollIntoViewIfNeeded();
      await tab.click();
      await expect(tab).toHaveAttribute("aria-selected", "true");
      await page.waitForTimeout(300);
      if (!(await fits())) wide.push(`meeting tab ${name}`);
    }
    for (const path of ["/", "/upload", "/record"]) {
      await page.goto(path);
      await page.waitForTimeout(500);
      if (!(await fits())) wide.push(path);
    }
    await page.goto(meetingUrl);
    await page.getByRole("tab", { name: /Series memory/ }).click();
    await page.getByRole("link", { name: "Open series" }).click();
    await expect(page.getByRole("heading", { name: /Weekly sync/ })).toBeVisible();
    if (!(await fits())) wide.push("series page");

    expect(wide, "pages that scroll sideways").toEqual([]);
    expect(errors, "errors on the page").toEqual([]);
  });
});
