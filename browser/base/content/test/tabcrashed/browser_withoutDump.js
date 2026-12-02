"use strict";

const PAGE =
  "data:text/html,<html><body>A%20regular,%20everyday,%20normal%20page.";

add_setup(async function () {
  prepareNoDump();
});

/**
 * Tests tab crash page when a dump is not available.
 */
add_task(async function test_without_dump() {
  return BrowserTestUtils.withNewTab(
    {
      gBrowser,
      url: PAGE,
    },
    async function (browser) {
      let tab = gBrowser.getTabForBrowser(browser);
      await BrowserTestUtils.crashFrame(browser);

      let tabClosingPromise = BrowserTestUtils.waitForTabClosing(tab);

      await SpecialPowers.spawn(browser, [], async function () {
        let doc = content.document;
        Assert.ok(
          doc.getElementById("viewCrashReports").hidden,
          "Local crash report control is hidden without a dump"
        );

        doc.getElementById("closeTab").click();
      });

      await tabClosingPromise;
    }
  );
});
