/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

const { ProfileDataUpgrader } = ChromeUtils.importESModule(
  "moz-src:///browser/components/ProfileDataUpgrader.sys.mjs"
);
const { Database } = ChromeUtils.importESModule(
  "resource://services-settings/Database.sys.mjs"
);

add_task(async function test_remove_only_translation_collections() {
  do_get_profile();

  const retired = new Database("main/translations-models-v2");
  const retained = new Database("main/noemafox-test-retained");
  registerCleanupFunction(async () => {
    await retained.clear();
    await retained.pruneAttachments([]);
  });

  for (const collection of [retired, retained]) {
    await collection.importChanges({}, 1, [
      { id: "record", last_modified: 1 },
    ]);
    await collection.saveAttachment("record", { source: "fixture" });
    await collection.saveAttachment("orphan", { source: "fixture" });
  }

  const pref = "browser.translations.enable";
  Services.prefs.setBoolPref(pref, true);
  await ProfileDataUpgrader.removeTranslationData();
  await ProfileDataUpgrader.removeTranslationData();

  Assert.ok(!Services.prefs.prefHasUserValue(pref), "Cleared the old pref");
  Assert.equal(await retired.getLastModified(), null, "Cleared the collection");
  Assert.ok(!(await retired.hasAttachments()), "Removed all model attachments");
  Assert.equal((await retained.list()).length, 1, "Kept the other collection");
  Assert.ok(await retained.hasAttachments(), "Kept the unrelated attachments");
});
