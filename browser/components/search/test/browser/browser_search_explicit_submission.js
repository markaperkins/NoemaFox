/* Any copyright is dedicated to the Public Domain.
 * http://creativecommons.org/publicdomain/zero/1.0/ */

const RESULT_URL =
  "https://example.com/browser/browser/components/search/test/browser/test.html";
const SUGGEST_URL =
  "https://example.com/browser/browser/components/search/test/browser/searchSuggestionEngine.sjs";

add_task(async function explicitSearchWithoutSuggestions() {
  await SearchTestUtils.installSearchExtension(
    {
      name: "NoemaFox Search Test",
      search_url: RESULT_URL,
      search_url_get_params: "q={searchTerms}",
      suggest_url: SUGGEST_URL,
      suggest_url_get_params: "query={searchTerms}",
    },
    { setAsDefault: true }
  );
  await SpecialPowers.pushPrefEnv({
    set: [["browser.search.separatePrivateDefault", false]],
  });
  await gCUITestUtils.addSearchBar();
  registerCleanupFunction(() => gCUITestUtils.removeSearchBar());
  const engine = SearchService.getEngineByName("NoemaFox Search Test");
  Assert.equal(
    engine.getSubmission("sample", "application/x-suggestions+json"),
    null,
    "A search extension can install with suggestion metadata without registering an endpoint"
  );

  const requests = [];
  const submissions = [];
  const observer = subject => {
    const url = subject.QueryInterface(Ci.nsIHttpChannel).URI.spec;
    if (url.startsWith(SUGGEST_URL)) {
      requests.push(url);
    }
    if (url.startsWith(RESULT_URL)) {
      submissions.push(url);
    }
  };
  Services.obs.addObserver(observer, "http-on-modify-request");
  const privateWindow = await BrowserTestUtils.openNewBrowserWindow({
    private: true,
  });

  try {
    for (const win of [window, privateWindow]) {
      await SimpleTest.promiseFocus(win);
      await BrowserTestUtils.withNewTab(
        { gBrowser: win.gBrowser, url: "about:blank" },
        async () => {
          const context = await UrlbarTestUtils.promiseAutocompleteResultPopup({
            window: win,
            value: "sample query",
          });
          Assert.ok(
            context.results.every(result => !result.payload.suggestion),
            "The address bar returned no query suggestions"
          );
          await submit(win, "sample query");
          const searchbar = win.document.getElementById("searchbar");
          searchbar.focus();
          searchbar.value = "toolbar query";
          await submit(win, "toolbar query");
        }
      );
    }

    await BrowserTestUtils.closeWindow(privateWindow);
    for (const url of ["about:home", "about:newtab"]) {
      await BrowserTestUtils.withNewTab(
        { gBrowser, url, waitForLoad: url !== "about:newtab" },
        async browser => {
          await TestUtils.waitForCondition(
            () =>
              browser.browsingContext.currentWindowGlobal?.documentURI.spec ===
              url
          );
          gURLBar.blur();
          await SpecialPowers.spawn(browser, [], async () => {
            const search = await ContentTaskUtils.waitForCondition(
              () =>
                !content.document.hidden &&
                content.document.querySelector("content-search-handoff-ui")
            );
            await search.updateComplete;
            search.shadowRoot.querySelector(".search-handoff-button").click();
          });
          await TestUtils.waitForCondition(() => gURLBar.focused);
          const query = url === "about:home" ? "home query" : "new tab query";
          EventUtils.sendString(query, window);
          await TestUtils.waitForCondition(() => gURLBar.value === query);
          await UrlbarTestUtils.promiseSearchComplete(window);
          await submit(window, query);
        }
      );
    }
    Assert.deepEqual(requests, [], "Typing never requested engine suggestions");
  } finally {
    Services.obs.removeObserver(observer, "http-on-modify-request");
    if (!privateWindow.closed) {
      await BrowserTestUtils.closeWindow(privateWindow);
    }
  }

  async function submit(win, value) {
    const expected = engine.getSubmission(value).uri.spec;
    const before = submissions.length;
    EventUtils.synthesizeKey("KEY_Enter", {}, win);
    await TestUtils.waitForCondition(
      () => submissions.length > before,
      `Submitting ${value} starts a search request`
    );
    Assert.equal(submissions.at(-1), expected, "Explicit search used the engine");
  }
});
