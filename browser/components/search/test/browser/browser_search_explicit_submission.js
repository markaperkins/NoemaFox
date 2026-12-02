/* Any copyright is dedicated to the Public Domain.
 * http://creativecommons.org/publicdomain/zero/1.0/ */

const RESULT_URL =
  "https://example.com/browser/browser/components/search/test/browser/test.html";
const SUGGEST_URL =
  "https://example.com/browser/browser/components/search/test/browser/searchSuggestionEngine.sjs";

add_task(async function explicitSearchWithoutSuggestions() {
  const extension = await SearchTestUtils.installSearchExtension(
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
  const observer = subject => {
    const url = subject.QueryInterface(Ci.nsIHttpChannel).URI.spec;
    if (url.startsWith(SUGGEST_URL)) {
      requests.push(url);
    }
  };
  Services.obs.addObserver(observer, "http-on-modify-request");
  const privateWindow = await BrowserTestUtils.openNewBrowserWindow({
    private: true,
  });

  try {
    for (const win of [window, privateWindow]) {
      await BrowserTestUtils.withNewTab(
        { gBrowser: win.gBrowser, url: "about:blank" },
        async browser => {
          const context = await UrlbarTestUtils.promiseAutocompleteResultPopup({
            window: win,
            value: "sample query",
          });
          Assert.ok(
            context.results.every(result => !result.payload.suggestion),
            "The address bar returned no query suggestions"
          );
          await submit(browser, win, "sample query");
          const searchbar = win.document.getElementById("searchbar");
          searchbar.focus();
          searchbar.value = "toolbar query";
          await submit(browser, win, "toolbar query");
        }
      );
    }

    for (const url of ["about:home", "about:newtab"]) {
      await BrowserTestUtils.withNewTab({ gBrowser, url }, async browser => {
        gURLBar.blur();
        await SpecialPowers.spawn(browser, [], async () => {
          const search = await ContentTaskUtils.waitForCondition(
            () => content.document.querySelector("content-search-handoff-ui")
          );
          await search.updateComplete;
          search.shadowRoot.querySelector(".search-handoff-button").click();
        });
        await TestUtils.waitForCondition(() => gURLBar.focused);
        EventUtils.sendString("home query", window);
        await TestUtils.waitForCondition(() => gURLBar.value === "home query");
        await UrlbarTestUtils.promiseSearchComplete(window);
        await submit(browser, window, "home query");
      });
    }
    Assert.deepEqual(requests, [], "Typing never requested engine suggestions");
  } finally {
    Services.obs.removeObserver(observer, "http-on-modify-request");
    await BrowserTestUtils.closeWindow(privateWindow);
    await extension.unload();
  }

  async function submit(browser, win, value) {
    info(`Submitting ${value} from ${browser.currentURI.spec}`);
    const expected = engine.getSubmission(value).uri.spec;
    const loaded = BrowserTestUtils.browserLoaded(browser, false, expected);
    EventUtils.synthesizeKey("KEY_Enter", {}, win);
    await loaded;
    Assert.equal(browser.currentURI.spec, expected, "Explicit search loaded");
  }
});
