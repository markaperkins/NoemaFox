/* Any copyright is dedicated to the Public Domain.
 * http://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

add_task(function test() {
  Assert.throws(
    () => UrlbarPrefs.get("browser.migration.version"),
    /Trying to access an unknown pref/,
    "Should throw when passing an untracked pref"
  );

  Assert.throws(
    () => UrlbarPrefs.set("browser.migration.version", 100),
    /Trying to access an unknown pref/,
    "Should throw when passing an untracked pref"
  );
  Assert.throws(
    () => UrlbarPrefs.set("maxRichResults", "10"),
    /Invalid value/,
    "Should throw when passing an invalid value type"
  );

  Assert.deepEqual(UrlbarPrefs.get("formatting.enabled"), true);
  UrlbarPrefs.set("formatting.enabled", false);
  Assert.deepEqual(UrlbarPrefs.get("formatting.enabled"), false);

  Assert.deepEqual(UrlbarPrefs.get("maxRichResults"), 10);
  UrlbarPrefs.set("maxRichResults", 6);
  Assert.deepEqual(UrlbarPrefs.get("maxRichResults"), 6);

  Assert.deepEqual(UrlbarPrefs.get("intentThreshold"), 0.5);
  UrlbarPrefs.set("intentThreshold", 0.75);
  // Due to rounding errors, floats are slightly imprecise, so we can't
  // directly compare what we set to what we retrieve.
  Assert.deepEqual(
    parseFloat(UrlbarPrefs.get("intentThreshold").toFixed(2)),
    0.75
  );
});

add_task(async function onNimbusChanged() {
  Services.prefs.setBoolPref("browser.urlbar.addons.featureGate", false);

  // Add an observer that throws an Error and an observer that does not define
  // anything to check whether the other observers can get notifications.
  UrlbarPrefs.addObserver({
    onPrefChanged() {
      throw new Error("From onPrefChanged");
    },
    onNimbusChanged() {
      throw new Error("From onNimbusChanged");
    },
  });
  UrlbarPrefs.addObserver({});

  const observer = {
    onPrefChanged(pref) {
      this.prefChangedList.push(pref);
    },
    onNimbusChanged(pref) {
      this.nimbusChangedList.push(pref);
    },
  };
  observer.prefChangedList = [];
  observer.nimbusChangedList = [];
  UrlbarPrefs.addObserver(observer);

  const doCleanup = await UrlbarTestUtils.initNimbusFeature({
    addonsFeatureGate: true,
  });
  Assert.equal(observer.prefChangedList.length, 0);
  Assert.ok(observer.nimbusChangedList.includes("addonsFeatureGate"));
  await doCleanup();
});

// Tests whether observer.onPrefChanged works.
add_task(async function onPrefChanged() {
  const doCleanup = await UrlbarTestUtils.initNimbusFeature({
    addonsFeatureGate: false,
  });
  Services.prefs.setBoolPref("browser.urlbar.addons.featureGate", false);

  // Add an observer that throws an Error and an observer that does not define
  // anything to check whether the other observers can get notifications.
  UrlbarPrefs.addObserver({
    onPrefChanged() {
      throw new Error("From onPrefChanged");
    },
    onNimbusChanged() {
      throw new Error("From onNimbusChanged");
    },
  });
  UrlbarPrefs.addObserver({});

  const deferred = Promise.withResolvers();
  const observer = {
    onPrefChanged(pref) {
      this.prefChangedList.push(pref);
      deferred.resolve();
    },
    onNimbusChanged(pref) {
      this.nimbusChangedList.push(pref);
      deferred.resolve();
    },
  };
  observer.prefChangedList = [];
  observer.nimbusChangedList = [];
  UrlbarPrefs.addObserver(observer);

  Services.prefs.setBoolPref("browser.urlbar.addons.featureGate", true);
  await deferred.promise;
  Assert.equal(observer.prefChangedList.length, 1);
  Assert.equal(observer.prefChangedList[0], "addons.featureGate");
  Assert.equal(observer.nimbusChangedList.length, 0);

  Services.prefs.clearUserPref("browser.urlbar.addons.featureGate");
  await doCleanup();
});

// Tests add function.
add_task(async function add() {
  info("Start from empty value");
  Services.prefs.setStringPref(
    "browser.urlbar.quicksuggest.realtimeOptIn.notNowTypes",
    ""
  );
  let result = UrlbarPrefs.get("quicksuggest.realtimeOptIn.notNowTypes");
  Assert.equal(result.size, 0);
  UrlbarPrefs.add("quicksuggest.realtimeOptIn.notNowTypes", "a");
  UrlbarPrefs.add("quicksuggest.realtimeOptIn.notNowTypes", "b");
  UrlbarPrefs.add("quicksuggest.realtimeOptIn.notNowTypes", "a");
  result = UrlbarPrefs.get("quicksuggest.realtimeOptIn.notNowTypes");
  Assert.equal(result.size, 2);
  Assert.ok(result.has("a"));
  Assert.ok(result.has("b"));

  info("Start from some values");
  Services.prefs.setStringPref(
    "browser.urlbar.quicksuggest.realtimeOptIn.notNowTypes",
    "a,b,c"
  );
  result = UrlbarPrefs.get("quicksuggest.realtimeOptIn.notNowTypes");
  Assert.equal(result.size, 3);
  UrlbarPrefs.add("quicksuggest.realtimeOptIn.notNowTypes", "a");
  UrlbarPrefs.add("quicksuggest.realtimeOptIn.notNowTypes", "b");
  UrlbarPrefs.add("quicksuggest.realtimeOptIn.notNowTypes", "a");
  UrlbarPrefs.add("quicksuggest.realtimeOptIn.notNowTypes", "d");
  result = UrlbarPrefs.get("quicksuggest.realtimeOptIn.notNowTypes");
  Assert.equal(result.size, 4);
  Assert.ok(result.has("a"));
  Assert.ok(result.has("b"));
  Assert.ok(result.has("c"));
  Assert.ok(result.has("d"));

  info("Test for singular value pref");
  Assert.throws(
    () => UrlbarPrefs.add("merino.providers", "a"),
    /The pref merino.providers should handle the values as Set but 'string'/
  );
  Assert.throws(
    () => UrlbarPrefs.add("addons.featureGate", true),
    /The pref addons.featureGate should handle the values as Set but 'boolean'/
  );
});
