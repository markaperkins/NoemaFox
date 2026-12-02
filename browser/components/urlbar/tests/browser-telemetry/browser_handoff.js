/* Any copyright is dedicated to the Public Domain.
 * http://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

add_setup(async function () {
  await SearchTestUtils.installSearchExtension(
    {
      search_url: "https://example.com/",
      search_url_get_params: "q={searchTerms}",
    },
    { setAsDefault: true }
  );

  const oldCanRecord = Services.telemetry.canRecordExtended;
  Services.telemetry.canRecordExtended = true;

  registerCleanupFunction(async function () {
    await PlacesUtils.history.clear();

    Services.telemetry.canRecordExtended = oldCanRecord;


    Services.telemetry.clearScalars();
    Services.telemetry.clearEvents();
  });
});

add_task(async function test_search() {
  Services.telemetry.clearScalars();
  Services.telemetry.clearEvents();
  clearSAPTelemetry();

  info("Load about:newtab in new window");
  const newtab = "about:newtab";
  const tab = await BrowserTestUtils.openNewForegroundTab(gBrowser);
  BrowserTestUtils.startLoadingURIString(tab.linkedBrowser, newtab);
  await BrowserTestUtils.browserStopped(tab.linkedBrowser, newtab);

  info("Focus on search input in newtab content");
  await SpecialPowers.spawn(tab.linkedBrowser, [], async function () {
    let handoffUI = await ContentTaskUtils.waitForCondition(
      () => content.document.querySelector("content-search-handoff-ui"),
      "Wait for content-search-handoff-ui to be created"
    );
    await handoffUI.updateComplete;
    let searchInput = handoffUI.shadowRoot.querySelector(
      ".search-handoff-button"
    );
    searchInput.click();
  });

  await BrowserTestUtils.waitForCondition(
    () => window.gURLBar._hideFocus,
    "Wait until _hideFocus will be true"
  );

  info("Search and wait the result");
  const onLoaded = BrowserTestUtils.browserLoaded(tab.linkedBrowser);
  EventUtils.synthesizeKey("q");
  EventUtils.synthesizeKey("VK_RETURN");
  await onLoaded;

  info("Check the telemetries");
  await assertHandoffResult();

  BrowserTestUtils.removeTab(tab);
});

add_task(async function test_search_private_mode() {
  Services.telemetry.clearScalars();
  Services.telemetry.clearEvents();
  clearSAPTelemetry();

  info("Open private window");
  let privateWindow = await BrowserTestUtils.openNewBrowserWindow({
    private: true,
  });
  let tab = privateWindow.gBrowser.selectedTab;

  info("Focus on search input in newtab content");
  await SpecialPowers.spawn(tab.linkedBrowser, [], async function () {
    let handoffUI = await ContentTaskUtils.waitForCondition(
      () => content.document.querySelector("content-search-handoff-ui"),
      "Wait for content-search-handoff-ui to be created"
    );
    await handoffUI.updateComplete;
    let searchInput = handoffUI.shadowRoot.querySelector(
      ".search-handoff-button"
    );
    searchInput.click();
  });

  await BrowserTestUtils.waitForCondition(
    () => privateWindow.gURLBar._hideFocus,
    "Wait until _hideFocus will be true"
  );

  info("Search and wait the result");
  const onLoaded = BrowserTestUtils.browserLoaded(tab.linkedBrowser);
  EventUtils.synthesizeKey("q", {}, privateWindow);
  EventUtils.synthesizeKey("VK_RETURN", {}, privateWindow);
  await onLoaded;

  info("Check the telemetries");
  await assertHandoffResult();

  await BrowserTestUtils.closeWindow(privateWindow);
});

async function assertHandoffResult() {
  await assertScalars([
    ["browser.engagement.navigation.urlbar_handoff", "search_enter", 1],
  ]);

  await SearchUITestUtils.assertSAPTelemetry({
    engineName: "Example",
    source: "urlbar_handoff",
    count: 1,
  });
}

async function assertScalars(expectedResults) {
  await TestUtils.waitForCondition(() => {
    const scalars = TelemetryTestUtils.getProcessScalars("parent", true);
    return expectedResults.every(([scalarName]) => scalarName in scalars);
  }, "Wait until the scalars have expected keyed scalars");

  const scalars = TelemetryTestUtils.getProcessScalars("parent", true);

  for (const [scalarName, key, value] of expectedResults) {
    TelemetryTestUtils.assertKeyedScalar(scalars, scalarName, key, value);
  }
}
