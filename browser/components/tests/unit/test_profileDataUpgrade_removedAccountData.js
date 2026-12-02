/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

const { ProfileDataUpgrader } = ChromeUtils.importESModule(
  "moz-src:///browser/components/ProfileDataUpgrader.sys.mjs"
);

add_task(async function test_remove_retired_sync_profile_data() {
  do_get_profile();
  const account = PathUtils.join(PathUtils.profileDir, "signedInUser.json");
  const sync = PathUtils.join(PathUtils.profileDir, "weave");
  const extensionStorage = PathUtils.join(PathUtils.profileDir, "storage-sync-v2.sqlite");
  await IOUtils.writeUTF8(account, "{}");
  await IOUtils.makeDirectory(sync);
  await IOUtils.writeUTF8(PathUtils.join(sync, "sync-state.json"), "{}");
  await IOUtils.writeUTF8(extensionStorage, "test data");
  Services.prefs.setStringPref("services.sync.username", "user@example.com");
  Services.prefs.setBoolPref("identity.fxaccounts.enabled", true);

  await ProfileDataUpgrader.removeAccountData();
  await ProfileDataUpgrader.removeAccountData();

  Assert.ok(!(await IOUtils.exists(account)), "The signed-in account state was removed");
  Assert.ok(!(await IOUtils.exists(sync)), "The dedicated Sync directory was removed");
  Assert.ok(await IOUtils.exists(extensionStorage), "Local extension storage was preserved");
  Assert.ok(!Services.prefs.prefHasUserValue("services.sync.username"));
  Assert.ok(!Services.prefs.prefHasUserValue("identity.fxaccounts.enabled"));
});
