/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

const { ProfileDataUpgrader } = ChromeUtils.importESModule(
  "moz-src:///browser/components/ProfileDataUpgrader.sys.mjs"
);

add_task(async function test_remove_legacy_history_index() {
  do_get_profile();

  const indexPath = PathUtils.join(PathUtils.profileDir, "places_semantic.sqlite");
  const indexFiles = [indexPath, indexPath + "-wal", indexPath + "-shm"];
  const unrelated = indexPath + ".keep";
  for (const path of [...indexFiles, unrelated]) {
    await IOUtils.writeUTF8(path, "fixture");
  }

  const prefs = [
    "places.semanticHistory.featureGate",
    "browser.urlbar.suggest.semanticHistory.separateGroup",
  ];
  for (const pref of prefs) {
    Services.prefs.setBoolPref(pref, true);
  }

  await ProfileDataUpgrader.removeSemanticHistoryIndex();
  await ProfileDataUpgrader.removeSemanticHistoryIndex();

  for (const path of indexFiles) {
    Assert.ok(!(await IOUtils.exists(path)), "Removed the legacy index file");
  }
  Assert.ok(await IOUtils.exists(unrelated), "Kept the unrelated file");
  for (const pref of prefs) {
    Assert.ok(!Services.prefs.prefHasUserValue(pref), "Cleared the old pref");
  }
});
