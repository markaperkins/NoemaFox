/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

requestLongerTimeout(3);

describe("settings ai features", () => {
  let doc, win;

  beforeEach(async function setup() {
    await SpecialPowers.pushPrefEnv({
      set: [["browser.preferences.aiControls", true]],
    });
    let aiControlsLoaded = TestUtils.topicObserved("ai-pane-loaded");
    await openPreferencesViaOpenPreferencesAPI("general", { leaveOpen: true });
    await aiControlsLoaded;
    doc = gBrowser.selectedBrowser.contentDocument;
    win = doc.documentGlobal;
  });

  afterEach(() => {
    BrowserTestUtils.removeTab(gBrowser.selectedTab);
  });

  function waitForAnimationFrame() {
    return new Promise(r => win.requestAnimationFrame(r));
  }

  describe("AI Controls visibility on General pane", () => {
    it("hides Translations setting when globally blocked via AI Controls toggle", async () => {
      await SpecialPowers.pushPrefEnv({
        set: [
          ["browser.ai.control.default", "available"],
          ["browser.ai.control.translations", "default"],
          ["browser.translations.enable", true],
        ],
      });

      let aiControlsTab = gBrowser.selectedTab;
      await openAiFeaturePanel(doc, win);

      await new Promise(resolve => open_preferences(resolve));
      let generalTab = gBrowser.selectedTab;
      let generalDoc = gBrowser.selectedBrowser.contentDocument;
      let generalWin = generalDoc.documentGlobal;
      const translationsPane = srdAwarePane("general", "languages");
      await maybeNavigateToPane(translationsPane, generalWin);

      const srdEnabled = Services.prefs.getBoolPref(
        "browser.settings-redesign.enabled"
      );
      let translationsSetting = generalWin.Preferences.getSetting(
        srdEnabled ? "offerTranslations" : "legacyTranslationsVisible"
      );
      let translationsGroup = srdEnabled
        ? generalDoc.querySelector('setting-group[groupid="translations"]')
        : generalDoc.getElementById("translationsGroup");
      Assert.ok(
        BrowserTestUtils.isVisible(translationsGroup),
        "Translations group is visible"
      );

      gBrowser.selectedTab = aiControlsTab;
      const toggle = doc.getElementById("aiControlDefaultToggle");
      const dialogEl = doc.querySelector("block-ai-confirmation-dialog");
      await dialogEl.updateComplete;
      let dialogShown = BrowserTestUtils.waitForEvent(
        dialogEl.dialog,
        "toggle"
      );
      EventUtils.synthesizeMouseAtCenter(toggle.buttonEl, {}, win);
      await dialogShown;
      Assert.ok(dialogEl.dialog.open, "Dialog is open");
      await waitForSettingChange(translationsSetting, () =>
        EventUtils.synthesizeMouseAtCenter(dialogEl.confirmButton, {}, win)
      );

      gBrowser.selectedTab = generalTab;
      await BrowserTestUtils.waitForCondition(
        () => !BrowserTestUtils.isVisible(translationsGroup),
        "Translations group is hidden after blocking"
      );

      // Explicitly enable Translations while globally blocked
      gBrowser.selectedTab = aiControlsTab;
      const translationsSelect = doc.getElementById(
        "aiControlTranslationsSelect"
      );
      translationsSelect.scrollIntoView();
      await waitForAnimationFrame();
      translationsSelect.focus();
      let pickerOpened = BrowserTestUtils.waitForSelectPopupShown(
        win.docShell.chromeEventHandler.documentGlobal
      );
      EventUtils.sendKey("space");
      const selectPopup = await pickerOpened;
      await waitForSettingChange(translationsSetting, () => {
        if (selectPopup.isNativeMenu) {
          selectPopup.activateItem(selectPopup.childNodes[0]);
        } else {
          EventUtils.sendKey("up");
          EventUtils.sendKey("return");
        }
      });

      gBrowser.selectedTab = generalTab;
      await BrowserTestUtils.waitForCondition(
        () => BrowserTestUtils.isVisible(translationsGroup),
        "Translations group is visible after explicitly enabling"
      );

      BrowserTestUtils.removeTab(generalTab);
    });
  });
});
