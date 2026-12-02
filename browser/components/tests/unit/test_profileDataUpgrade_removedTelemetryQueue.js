/* Any copyright is dedicated to the Public Domain.
 * http://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

Cu.importGlobalProperties(["indexedDB"]);

const { ProfileDataUpgrader } = ChromeUtils.importESModule(
  "moz-src:///browser/components/ProfileDataUpgrader.sys.mjs"
);
const { makeFakeAppDir } = ChromeUtils.importESModule(
  "resource://testing-common/AppData.sys.mjs"
);
const { IndexedDB } = ChromeUtils.importESModule(
  "resource://gre/modules/IndexedDB.sys.mjs"
);

add_task(async function clear_outgoing_telemetry_from_old_profiles() {
  do_get_profile();
  const appDir = await makeFakeAppDir();
  const profile = PathUtils.profileDir;
  const datareporting = PathUtils.join(profile, "datareporting");
  const archive = PathUtils.join(datareporting, "archived");
  const pending = PathUtils.join(profile, "saved-telemetry-pings");
  const oldAppPings = PathUtils.join(appDir, "Pending Pings");
  for (const directory of [archive, pending, oldAppPings]) {
    await IOUtils.makeDirectory(directory);
    await IOUtils.writeJSON(PathUtils.join(directory, "old.json"), {});
  }
  const aborted = PathUtils.join(datareporting, "aborted-session-ping");
  await IOUtils.writeJSON(aborted, {});
  const oldPreference = "datareporting.usage.uploadEnabled";
  Services.prefs.setBoolPref(oldPreference, true);
  for (const name of ["taarId", "ordinary-cookie"]) {
    Services.cookies.add(
      "addons.mozilla.org",
      "/",
      name,
      "fixture",
      true,
      true,
      true,
      Number.MAX_SAFE_INTEGER,
      {},
      Ci.nsICookie.SAMESITE_LAX,
      Ci.nsICookie.SCHEME_HTTPS
    );
  }

  await ProfileDataUpgrader.removeTelemetryQueue();
  for (const path of [pending, oldAppPings, aborted]) {
    Assert.ok(!(await IOUtils.exists(path)), "Outgoing queue entry is removed");
  }
  Assert.ok(await IOUtils.exists(archive), "The local diagnostics archive remains");
  Assert.ok(!Services.prefs.prefHasUserValue(oldPreference));
  Assert.ok(!Services.cookies.cookieExists("addons.mozilla.org", "/", "taarId", {}));
  Assert.ok(Services.cookies.cookieExists("addons.mozilla.org", "/", "ordinary-cookie", {}));
});

add_task(async function remove_old_private_attribution_database() {
  do_get_profile();
  const pref = "dom.private-attribution.submission.enabled";
  Services.prefs.setBoolPref(pref, true);
  for (const name of ["PrivateAttribution", "UnrelatedData"]) {
    const db = await IndexedDB.open(name, 1, upgraded => {
      upgraded.createObjectStore("data");
    });
    db.close();
  }

  await ProfileDataUpgrader.removePrivateAttributionData();
  await ProfileDataUpgrader.removePrivateAttributionData();
  Assert.ok(!Services.prefs.prefHasUserValue(pref));

  const unrelated = await IndexedDB.open("UnrelatedData", 1);
  Assert.ok(unrelated.objectStoreNames.contains("data"));
  unrelated.close();
  Assert.ok(
    !(await indexedDB.databases()).some(db => db.name === "PrivateAttribution")
  );
});
