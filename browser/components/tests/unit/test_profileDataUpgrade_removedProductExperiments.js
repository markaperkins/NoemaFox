/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

const { ProfileDataUpgrader } = ChromeUtils.importESModule(
  "moz-src:///browser/components/ProfileDataUpgrader.sys.mjs"
);

add_task(async function retire_cached_enrollment_and_keep_local_override() {
  do_get_profile();
  const retiredPref = "browser.tabs.warnOnClose";
  const changedPref = "browser.tabs.warnOnOpen";
  Services.prefs.setBoolPref(retiredPref, false);
  Services.prefs.setBoolPref(changedPref, false);
  registerCleanupFunction(() => {
    Services.prefs.clearUserPref(retiredPref);
    Services.prefs.clearUserPref(changedPref);
  });
  const featureId = "example";
  const cachedPref = "nimbus.syncdatastore.example.enabled";
  Services.prefs.setBoolPref(cachedPref, true);
  const path = PathUtils.join(PathUtils.profileDir, "ExperimentStoreData.json");
  await IOUtils.writeJSON(path, {
    example: {
      active: true,
      branch: {
        features: [{ featureId, value: { close: false, open: true } }],
      },
      prefs: [
        {
          featureId,
          name: retiredPref,
          variable: "close",
          branch: "user",
          originalValue: null,
        },
        {
          featureId,
          name: changedPref,
          variable: "open",
          branch: "user",
          originalValue: null,
        },
      ],
    },
  });

  await ProfileDataUpgrader.removeRetiredExperiments();
  Assert.ok(!Services.prefs.prefHasUserValue(retiredPref));
  Assert.ok(Services.prefs.prefHasUserValue(changedPref));
  Assert.ok(!Services.prefs.getBoolPref(changedPref));
  Assert.ok(!Services.prefs.prefHasUserValue(cachedPref));
  Assert.ok(!(await IOUtils.exists(path)));
});
