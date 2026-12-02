"use strict";

add_task(async function restore_tab_after_a_local_crash() {
  await BrowserTestUtils.withNewTab(
    { gBrowser, url: "data:text/html,Tab%20to%20restore" },
    async browser => {
      const tab = gBrowser.getTabForBrowser(browser);
      await BrowserTestUtils.crashFrame(browser);
      const page = browser.contentDocument;
      Assert.ok(
        !page.getElementById("viewCrashReports").hidden,
        "A local report is available"
      );
      const restored = BrowserTestUtils.waitForEvent(tab, "SSTabRestored");
      page.getElementById("restoreTab").click();
      await restored;
    }
  );
});
