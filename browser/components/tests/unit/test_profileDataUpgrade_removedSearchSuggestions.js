/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

const { ProfileDataUpgrader } = ChromeUtils.importESModule(
  "moz-src:///browser/components/ProfileDataUpgrader.sys.mjs"
);
const { FormHistory } = ChromeUtils.importESModule(
  "resource://gre/modules/FormHistory.sys.mjs"
);

add_task(async function removeOnlySearchSuggestionData() {
  do_get_profile();
  const store = PathUtils.join(PathUtils.profileDir, "suggest.sqlite");
  await IOUtils.writeUTF8(store, "old database");
  await IOUtils.writeUTF8(store + "-wal", "old journal");
  const pref = "browser.urlbar.quicksuggest.enabled";
  Services.prefs.setBoolPref(pref, true);
  await FormHistory.update([
    { op: "add", fieldname: "searchbar-history", value: "old query" },
    { op: "add", fieldname: "web-form", value: "ordinary form value" },
  ]);

  await ProfileDataUpgrader.removeSearchSuggestionData();
  await ProfileDataUpgrader.removeSearchSuggestionData();

  Assert.ok(!Services.prefs.prefHasUserValue(pref), "Cleared old Suggest pref");
  Assert.ok(!(await IOUtils.exists(store)), "Removed the old suggestion database");
  Assert.ok(!(await IOUtils.exists(store + "-wal")), "Removed its WAL");
  Assert.deepEqual(
    await FormHistory.search(["value"], { fieldname: "searchbar-history" }),
    [],
    "Removed stored search queries"
  );
  Assert.deepEqual(
    await FormHistory.search(["value"], { fieldname: "web-form" }),
    [{ value: "ordinary form value" }],
    "Preserved ordinary web form history"
  );
});
