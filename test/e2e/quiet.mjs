import { chromium } from '@playwright/test';

/** A headless Chromium that makes no sound on the machine running the tests: audio muted, and no `speechSynthesis` (the system voice speaks past --mute-audio), so the game falls back to its chime. */
export async function launchQuiet(args = []) {
  const browser = await chromium.launch({ args: ['--mute-audio', ...args] });
  const newContext = browser.newContext.bind(browser);
  browser.newContext = async (options) => {
    const context = await newContext(options);
    await context.addInitScript(() => Object.defineProperty(window, 'speechSynthesis', { value: undefined }));
    return context;
  };
  browser.newPage = async (options) => (await browser.newContext(options)).newPage();
  return browser;
}
