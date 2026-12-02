/* Any copyright is dedicated to the Public Domain.
 * http://creativecommons.org/publicdomain/zero/1.0/ */

const { LinkPreview } = ChromeUtils.importESModule(
  "moz-src:///browser/components/genai/LinkPreview.sys.mjs"
);
const { LinkPreviewChild } = ChromeUtils.importESModule(
  "resource:///actors/LinkPreviewChild.sys.mjs"
);

const { Readerable } = ChromeUtils.importESModule(
  "resource://gre/modules/Readerable.sys.mjs"
);

const { sinon } = ChromeUtils.importESModule(
  "resource://testing-common/Sinon.sys.mjs"
);
const TEST_LINK_URL = "https://example.com";

/**
 * Tests that the Link Preview feature is correctly triggered when the Shift+Alt
 * key is pressed.
 *
 * This test performs the following steps:
 * 1. Enables the Link Preview feature via the preference `"browser.linkPreview.enabled"`.
 * 2. Creates and dispatches a `keydown` event with the `altKey` property set to `true`.
 * 3. Sets an over link using `XULBrowserWindow.setOverLink`.
 * 4. Verifies that the `_maybeLinkPreview` method of `LinkPreview` is called with the correct window.
 */
add_task(async function test_link_preview_with_shift_alt_key_event() {
  await SpecialPowers.pushPrefEnv({
    set: [
      ["browser.linkPreview.enabled", true],
      ["browser.linkPreview.shift", true],
    ],
  });

  let stub = sinon.stub(LinkPreview, "_maybeLinkPreview");

  ok(!LinkPreview.keyboardComboActive, "not yet active");

  window.dispatchEvent(
    new KeyboardEvent("keydown", {
      bubbles: true,
      cancelable: true,
      altKey: true,
    })
  );

  ok(!LinkPreview.keyboardComboActive, "just alt insufficient");

  window.dispatchEvent(
    new KeyboardEvent("keydown", {
      bubbles: true,
      cancelable: true,
      shiftKey: true,
    })
  );

  ok(LinkPreview.keyboardComboActive, "just shift is sufficient");

  window.dispatchEvent(
    new KeyboardEvent("keydown", {
      bubbles: true,
      cancelable: true,
      altKey: true,
      ctrlKey: true,
      shiftKey: true,
    })
  );

  ok(!LinkPreview.keyboardComboActive, "extra control also not active");

  let keydownEvent = new KeyboardEvent("keydown", {
    bubbles: true,
    cancelable: true,
    altKey: true,
    shiftKey: true,
  });
  window.dispatchEvent(keydownEvent);

  ok(LinkPreview.keyboardComboActive, "shift+alt active");

  XULBrowserWindow.setOverLink(TEST_LINK_URL, {});

  ok(
    stub.calledWith(window),
    "_maybeLinkPreview was called with the correct window"
  );

  stub.restore();
  Services.prefs.clearUserPref("browser.linkPreview.enabled");
  LinkPreview.keyboardComboActive = false;
});

/**
 * Tests long press of mouse to trigger link preview.
 */
add_task(async function test_link_preview_with_long_press() {
  await SpecialPowers.pushPrefEnv({
    set: [
      ["browser.linkPreview.enabled", true],
      ["browser.linkPreview.longPressMs", 0],
    ],
  });

  const stub = sinon.stub(LinkPreview, "renderLinkPreviewPanel");

  XULBrowserWindow.setOverLink(TEST_LINK_URL, {});

  is(LinkPreview.cancelLongPress, null, "long press not started");

  window.dispatchEvent(new MouseEvent("mousedown", { button: 1 }));

  is(LinkPreview.cancelLongPress, null, "long press ignore non-primary button");

  window.dispatchEvent(new MouseEvent("mousedown", { ctrlKey: true }));

  is(LinkPreview.cancelLongPress, null, "long press ignore modifier keys");

  window.dispatchEvent(new MouseEvent("mousedown"));

  ok(LinkPreview.cancelLongPress, "long press timer started");

  window.dispatchEvent(new MouseEvent("mouseup"));

  is(LinkPreview.cancelLongPress, null, "long press cancelled");
  is(stub.callCount, 0, "no link preview shown");

  window.dispatchEvent(new MouseEvent("mousedown"));

  await TestUtils.waitForCondition(
    () => stub.callCount,
    "waiting for long press timer"
  );

  is(LinkPreview.cancelLongPress, null, "long press completed");
  is(stub.callCount, 1, "preview shown");
  is(stub.firstCall.args[0], window, "link preview shown for correct window");
  is(stub.firstCall.args[1], TEST_LINK_URL, "preview test link");

  stub.restore();
});

/**
 * Tests that regular typing prevents link preview.
 */
add_task(async function test_link_preview_with_typing() {
  await SpecialPowers.pushPrefEnv({
    set: [["browser.linkPreview.shift", true]],
  });

  const stub = sinon.stub(LinkPreview, "renderLinkPreviewPanel");

  XULBrowserWindow.setOverLink(TEST_LINK_URL, {});

  is(LinkPreview.recentTyping, 0, "recent typing unset");

  window.dispatchEvent(
    new KeyboardEvent("keydown", {
      bubbles: true,
      cancelable: true,
      key: ":",
    })
  );

  ok(LinkPreview.recentTyping, "recent typing set");
  ok(!LinkPreview.keyboardComboActive, "typing isn't combo");
  is(stub.callCount, 0, "no link preview shown");

  window.dispatchEvent(
    new KeyboardEvent("keydown", {
      bubbles: true,
      cancelable: true,
      shiftKey: true,
    })
  );

  ok(LinkPreview.keyboardComboActive, "shift is combo");
  is(stub.callCount, 0, "no link preview shown");

  await SpecialPowers.pushPrefEnv({
    set: [["browser.linkPreview.recentTypingMs", 0]],
  });

  window.dispatchEvent(
    new KeyboardEvent("keydown", {
      bubbles: true,
      cancelable: true,
      shiftKey: true,
    })
  );

  is(stub.callCount, 1, "preview shown without typing delay");

  window.dispatchEvent(
    new KeyboardEvent("keydown", {
      bubbles: true,
      cancelable: true,
      key: "Tab",
      shiftKey: true,
    })
  );

  ok(LinkPreview.recentTyping, "recent typing set for shift-tab");

  stub.restore();
  LinkPreview.recentTyping = 0;
});

/**
 * Tests that certain behaviors do not trigger unexpectedly.
 */
add_task(async function test_link_preview_no_trigger() {
  await SpecialPowers.pushPrefEnv({
    set: [["browser.linkPreview.shift", true]],
  });

  const stub = sinon.stub(LinkPreview, "renderLinkPreviewPanel");

  LinkPreview.keyboardComboActive = true;
  XULBrowserWindow.setOverLink(TEST_LINK_URL, {});

  ok(LinkPreview.overLinkTime, "have some time");
  is(stub.callCount, 1, "preview shown");

  LinkPreview.overLinkTime -= 10000;

  window.dispatchEvent(
    new KeyboardEvent("keydown", {
      bubbles: true,
      cancelable: true,
      shiftKey: true,
    })
  );

  is(stub.callCount, 1, "ignored for stale link");

  XULBrowserWindow.setOverLink(TEST_LINK_URL, {});

  is(stub.callCount, 2, "shown again");

  XULBrowserWindow.setOverLink(TEST_LINK_URL, {});

  is(stub.callCount, 3, "and again");

  XULBrowserWindow.setOverLink(TEST_LINK_URL + "#", {});

  is(stub.callCount, 3, "ignored single page #");

  XULBrowserWindow.setOverLink("javascript:void(0)", {});

  is(stub.callCount, 3, "ignored single page javascript:");

  stub.restore();
});

/**
 * Tests that no event is dispatched when the Link Preview feature is disabled, even if the Alt key is pressed.
 *
 * This test performs the following steps:
 * 1. Disables the Link Preview feature via the preference `"browser.linkPreview.enabled"`.
 * 2. Creates and dispatches a `keydown` event with the `altKey` property set to `true`.
 * 3. Sets an over link using `XULBrowserWindow.setOverLink`.
 * 4. Verifies that the `_maybeLinkPreview` method of `LinkPreview` is not called.
 */
add_task(async function test_no_event_triggered_when_disabled_with_alt_key() {
  await SpecialPowers.pushPrefEnv({
    set: [["browser.linkPreview.enabled", false]],
  });

  let stub = sinon.stub(LinkPreview, "_maybeLinkPreview");

  let keydownEvent = new KeyboardEvent("keydown", {
    bubbles: true,
    cancelable: true,
    altKey: true,
    shiftKey: true,
  });
  window.dispatchEvent(keydownEvent);

  XULBrowserWindow.setOverLink(TEST_LINK_URL, {});

  ok(
    !stub.called,
    "_maybeLinkPreview should not be called when the feature is disabled"
  );

  stub.restore();
  Services.prefs.clearUserPref("browser.linkPreview.enabled");
  LinkPreview.keyboardComboActive = false;
});

/**
 * Test that page data is fetched.
 */
add_task(async function test_fetch_page_data() {
  await SpecialPowers.pushPrefEnv({
    set: [["browser.linkPreview.enabled", true]],
  });
  const actor =
    window.browsingContext.currentWindowContext.getActor("LinkPreview");
  const result = await actor.fetchPageData(
    "https://example.com/browser/browser/components/genai/tests/browser/data/readableEn.html"
  );

  ok(result.article, "article should be populated");
  ok(result.rawMetaInfo, "rawMetaInfo should be populated");
  ok(result.meta.imageUrl, "imageUrl should be populated");
  ok(result.meta, "meta should be populated");
  ok(result.urlComponents, "urlComponents should be populated");
  is(
    result.meta.description,
    "This is the article description.",
    "description should be correct"
  );
  is(
    result.rawMetaInfo["html:title"],
    "Article title",
    "title from raw metainfo should be correct"
  );
  is(result.meta.title, "Article title", "title should be correct");
  is(
    result.meta.imageUrl,
    "https://example.com/article-image.jpg",
    "imageUrl should be correct"
  );
  is(
    result.urlComponents.domain,
    "example.com",
    "url domain should be correct"
  );
  is(
    result.urlComponents.filename,
    "readableEn.html",
    "url filename should be correct"
  );
});

/**
 * Test that Shift-JIS encoding is handled correctly.
 */
add_task(async function test_fetch_shift_jis() {
  await SpecialPowers.pushPrefEnv({
    set: [["browser.linkPreview.enabled", true]],
  });
  const actor =
    window.browsingContext.currentWindowContext.getActor("LinkPreview");
  const result = await actor.fetchPageData(
    "https://example.com/browser/browser/components/genai/tests/browser/data/encodingWithShiftJIS.html"
  );

  ok(!result.error, "should not have an error");
  is(
    result.rawMetaInfo["html:title"],
    "Shift-JIS テスト",
    "title should be correct"
  );
});

/**
 * Test fetching errors.
 */
add_task(async function test_fetch_errors() {
  await SpecialPowers.pushPrefEnv({
    set: [["browser.linkPreview.enabled", true]],
  });
  const actor =
    window.browsingContext.currentWindowContext.getActor("LinkPreview");
  // eslint-disable-next-line sdl/no-insecure-url
  let result = await actor.fetchPageData("http://example.com/");

  ok(result.error, "got error from fetching http");
  is(
    result.error.result,
    Cr.NS_ERROR_UNKNOWN_PROTOCOL,
    "error result should be protocol"
  );

  result = await actor.fetchPageData(
    "https://itisatrap.org/firefox/its-a-trap.html"
  );
  ok(result.error, "got error from fetching trap");
  is(
    result.error.result,
    Cr.NS_ERROR_PHISHING_URI,
    "error result should be phishing"
  );

  result = await actor.fetchPageData("https://unknown.host.example.com");
  ok(result.error, "got error from fetching host");
  is(
    result.error.result,
    Cr.NS_ERROR_UNKNOWN_HOST,
    "error result should be host"
  );
});

/**
 * Test that link preview panel is shown.
 */
add_task(async function test_link_preview_panel_shown() {
  const url =
    "https://example.com/browser/browser/components/genai/tests/browser/data/readableEn.html";
  LinkPreview.keyboardComboActive = "shift";
  XULBrowserWindow.setOverLink(url, {});

  const panel = await TestUtils.waitForCondition(() =>
    document.getElementById("link-preview-panel")
  );
  await BrowserTestUtils.waitForEvent(panel, "popupshown");

  const card = panel.querySelector("link-preview-card");
  await card.updateComplete;
  is(
    card.shadowRoot.querySelector("h2 a").textContent.trim(),
    "Article title",
    "The preview shows the page title"
  );
  is(
    card.shadowRoot.querySelector(".og-card-description").textContent,
    "This is the article description.",
    "The preview shows the page description"
  );
  ok(!("textContent" in card.pageData.article), "Full article text is omitted");

  panel.remove();
  LinkPreview.keyboardComboActive = false;
});

/**
 * Test that LinkPreview blocks pages on domains that don't support Reader Mode
 */
add_task(async function test_reader_mode_blocked_domains() {
  await SpecialPowers.pushPrefEnv({
    set: [["browser.linkPreview.enabled", true]],
  });

  const fetchHTML = async url => {
    const response = await fetch(url, { method: "GET" });
    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }
    return await response.text(); // returns raw HTML as string
  };

  const stub = sinon
    .stub(LinkPreviewChild.prototype, "fetchHTML")
    .callsFake(async _ => {
      return fetchHTML(
        "https://example.com/browser/browser/components/genai/tests/browser/data/readableEn.html"
      );
    });

  const actor =
    window.browsingContext.currentWindowContext.getActor("LinkPreview");

  let result;

  Assert.greaterOrEqual(
    Readerable._blockedHosts.length,
    2,
    "we have enough in blockedHosts"
  );

  for (const url of Readerable._blockedHosts) {
    if (url === "github.com") {
      continue;
    }
    result = await actor.fetchPageData(url);
    Assert.deepEqual(
      result.article,
      {},
      `article should be empty for url ${url}`
    );
    ok(result.meta, "meta should be populated");

    is(
      result.rawMetaInfo["html:title"],
      "Article title",
      "title from raw metainfo should be correct"
    );
  }

  stub.restore();
  Services.prefs.clearUserPref("browser.linkPreview.enabled");
});

/**
 * Test that settings icon is correctly rendered in the link preview card.
 */
add_task(async function test_link_preview_settings_icon_rendered() {
  await SpecialPowers.pushPrefEnv({
    set: [["browser.linkPreview.enabled", true]],
  });

  const openPreferencesStub = sinon.stub(window, "openPreferences");

  const READABLE_PAGE_URL =
    "https://example.com/browser/browser/components/genai/tests/browser/data/readableEn.html";

  LinkPreview.keyboardComboActive = true;
  XULBrowserWindow.setOverLink(READABLE_PAGE_URL, {});

  // Wait for panel to appear
  const panel = await TestUtils.waitForCondition(
    () => document.getElementById("link-preview-panel"),
    "Timed out waiting for link-preview-panel"
  );
  await BrowserTestUtils.waitForEvent(panel, "popupshown");

  const card = panel.querySelector("link-preview-card");
  ok(card, "Card created for link preview");

  await TestUtils.waitForCondition(
    () =>
      card.shadowRoot.querySelector(
        "moz-button[data-l10n-id='link-preview-settings-button']"
      ),
    "Timed out waiting for settings button"
  );

  const settingsButton = card.shadowRoot.querySelector(
    "moz-button[data-l10n-id='link-preview-settings-button']"
  );

  ok(settingsButton, "Settings button is rendered");

  is(
    settingsButton.getAttribute("type"),
    "icon ghost",
    "Settings button has correct type"
  );

  settingsButton.click();

  ok(
    openPreferencesStub.calledWith("general-link-preview"),
    "openPreferences called with correct argument when settings button clicked"
  );

  // Clean up
  panel.remove();
  openPreferencesStub.restore();
  LinkPreview.keyboardComboActive = false;
});
