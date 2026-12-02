/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

const { ProfileDataUpgrader } = ChromeUtils.importESModule(
  "moz-src:///browser/components/ProfileDataUpgrader.sys.mjs"
);

add_task(async function test_remove_smart_window_profile_data() {
  do_get_profile();

  const files = [
    "chat-store.sqlite",
    "chat-store.sqlite-journal",
    "chat-store.sqlite-shm",
    "chat-store.sqlite-wal",
    "memories.json.lz4",
  ].map(name => PathUtils.join(PathUtils.profileDir, name));
  const unrelated = PathUtils.join(PathUtils.profileDir, "unrelated.sqlite");
  for (const path of [...files, unrelated]) {
    await IOUtils.writeUTF8(path, "fixture");
  }

  const prefs = [
    "browser.aiwindow.enabled",
    "browser.smartwindow.isDefaultWindow",
    "browser.ai.control.smartWindow",
  ];
  for (const pref of prefs) {
    Services.prefs.setBoolPref(pref, true);
  }

  await ProfileDataUpgrader.removeSmartWindowState();
  await ProfileDataUpgrader.removeSmartWindowState();

  for (const path of files) {
    Assert.ok(!(await IOUtils.exists(path)), "Removed obsolete assistant data");
  }
  Assert.ok(await IOUtils.exists(unrelated), "Kept unrelated profile data");
  for (const pref of prefs) {
    Assert.ok(!Services.prefs.prefHasUserValue(pref), "Cleared an old preference");
  }
});
