/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

const { ProfileDataUpgrader } = ChromeUtils.importESModule(
  "moz-src:///browser/components/ProfileDataUpgrader.sys.mjs"
);

add_task(function test_remove_legacy_sidebar_chatbot_state() {
  const toolsPref = "sidebar.main.tools";
  const retiredPrefs = [
    "browser.ml.chat.enabled",
    "browser.ml.chat.provider",
    "browser.ai.control.sidebarChatbot",
    "sidebar.newTool.migration.aichat",
    "sidebar.notification.badge.aichat",
  ];
  Services.prefs.setStringPref(toolsPref, "history,aichat,bookmarks");
  for (const pref of retiredPrefs) {
    Services.prefs.setStringPref(pref, "legacy value");
  }

  ProfileDataUpgrader.removeSidebarChatbotState();
  ProfileDataUpgrader.removeSidebarChatbotState();

  Assert.equal(
    Services.prefs.getStringPref(toolsPref),
    "history,bookmarks",
    "Other tools and their order are preserved"
  );
  for (const pref of retiredPrefs) {
    Assert.ok(!Services.prefs.prefHasUserValue(pref), "Cleared the old pref");
  }
});
