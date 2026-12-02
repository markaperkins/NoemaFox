"use strict";

const { TelemetryTestUtils } = ChromeUtils.importESModule(
  "resource://testing-common/TelemetryTestUtils.sys.mjs"
);

/* eslint-disable mozilla/no-redeclare-with-import-autofix */
const { ContentTaskUtils } = ChromeUtils.importESModule(
  "resource://testing-common/ContentTaskUtils.sys.mjs"
);

/**
 * Monkey patches TabCrashHandler.getDumpID to return null in order to test
 * about:tabcrashed when a dump is not available.
 */
function prepareNoDump() {
  let originalGetDumpID = TabCrashHandler.getDumpID;
  TabCrashHandler.getDumpID = function () {
    return null;
  };
  registerCleanupFunction(() => {
    TabCrashHandler.getDumpID = originalGetDumpID;
  });
}

const kBuildidMatchEnv = "MOZ_BUILDID_MATCH_DONTSEND";

function setBuildidMatchDontSendEnv() {
  info("Setting " + kBuildidMatchEnv + "=1");
  Services.env.set(kBuildidMatchEnv, "1");
}

function unsetBuildidMatchDontSendEnv() {
  info("Unsetting " + kBuildidMatchEnv);
  Services.env.set(kBuildidMatchEnv, "0");
}

const kBuildidMismatchEnv = "MOZ_FORCE_BUILDID_MISMATCH";

function setBuildidMismatchEnv() {
  info("Setting " + kBuildidMismatchEnv + "=1");
  Services.env.set(kBuildidMismatchEnv, "1");
}

function unsetBuildidMismatchEnv() {
  info("Unsetting " + kBuildidMismatchEnv);
  Services.env.set(kBuildidMismatchEnv, "0");
}

function getEventPromise(eventName, eventKind) {
  return new Promise(function (resolve) {
    info("Installing event listener (" + eventKind + ")");
    window.addEventListener(
      eventName,
      () => {
        ok(true, "Received " + eventName + " (" + eventKind + ") event");
        info("Call resolve() for " + eventKind + " event");
        resolve();
      },
      { once: true }
    );
    info("Installed event listener (" + eventKind + ")");
  });
}

async function openNewTab(forceCrash) {
  const PAGE =
    "data:text/html,<html><body>A%20regular,%20everyday,%20normal%20page.";

  let options = {
    gBrowser,
    PAGE,
    waitForLoad: false,
    waitForStateStop: false,
    forceNewProcess: true,
  };

  let tab = await BrowserTestUtils.openNewForegroundTab(options);
  if (forceCrash === true) {
    let browser = tab.linkedBrowser;
    await BrowserTestUtils.crashFrame(
      browser,
      /* shouldShowTabCrashPage */ false,
      /* shouldClearMinidumps */ true,
      /* BrowsingContext */ null
    );
  }

  return tab;
}

async function closeTab(tab) {
  await TestUtils.waitForTick();
  BrowserTestUtils.removeTab(tab);
}

const kInterval = 100; /* ms */
const kRetries = 5;

/**
 * This function waits until utility scalars are reported into the
 * scalar snapshot.
 */
async function waitForProcessScalars(name) {
  await ContentTaskUtils.waitForCondition(
    () => {
      const scalars = TelemetryTestUtils.getProcessScalars("parent");
      return Object.keys(scalars).includes(name);
    },
    `Waiting for ${name} scalars to have been set`,
    kInterval,
    kRetries
  );
}

async function getTelemetry(name) {
  try {
    await waitForProcessScalars(name);
    const scalars = TelemetryTestUtils.getProcessScalars("parent");
    return scalars[name];
  } catch (ex) {
    const msg = `Waiting for ${name} scalars to have been set`;
    if (ex.indexOf(msg) === 0) {
      return undefined;
    }
    throw ex;
  }
}

async function getFalsePositiveTelemetry() {
  return await getTelemetry(
    "dom.contentprocess.buildID_mismatch_false_positive"
  );
}

async function getTrueMismatchTelemetry() {
  return await getTelemetry("dom.contentprocess.buildID_mismatch");
}

// The logic bound to dom.ipc.processPrelaunch.enabled will react to value
// changes: https://searchfox.org/mozilla-central/rev/ecd91b104714a8b2584a4c03175be50ccb3a7c67/dom/ipc/PreallocatedProcessManager.cpp#171-195
// So we force flip to ensure we have no dangling process.
async function forceCleanProcesses() {
  const origPrefValue = SpecialPowers.getBoolPref(
    "dom.ipc.processPrelaunch.enabled"
  );
  await SpecialPowers.setBoolPref(
    "dom.ipc.processPrelaunch.enabled",
    !origPrefValue
  );
  await SpecialPowers.setBoolPref(
    "dom.ipc.processPrelaunch.enabled",
    origPrefValue
  );
  const currPrefValue = SpecialPowers.getBoolPref(
    "dom.ipc.processPrelaunch.enabled"
  );
  Assert.strictEqual(
    currPrefValue,
    origPrefValue,
    "processPrelaunch properly re-enabled"
  );
}
