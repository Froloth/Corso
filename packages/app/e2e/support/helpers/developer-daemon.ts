import type { Page } from "@playwright/test";

/**
 * Keeps a page off the developer's own daemon on :7373. Every page a test opens needs this before
 * it first navigates.
 */
export async function blockDeveloperDaemon(page: Page): Promise<void> {
  await page.route(/:7373\b/, (route) => route.abort());
  await page.routeWebSocket(/:7373\b/, async (socket) => {
    await socket.close({ code: 1008, reason: "Blocked developer daemon during e2e." });
  });
}
