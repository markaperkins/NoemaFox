/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

"use strict";

/**
 * This test checks that multiple foreground update checks are combined into
 * a single web request.
 */

add_task(async function setup() {
  setupTestCommon();
  start_httpserver();
  setUpdateURL(gURLData + gHTTPHandlerPath);
  setUpdateChannel("test_channel");

  let patches = getRemotePatchString({});
  let updateString = getRemoteUpdateString({}, patches);
  gResponseBody = getRemoteUpdatesXMLString(updateString);
});

add_task(async function testUpdateCheckCombine() {
  gUpdateCheckCount = 0;
  let check1 = gUpdateChecker.checkForUpdates(gUpdateChecker.FOREGROUND_CHECK);
  let check2 = gUpdateChecker.checkForUpdates(gUpdateChecker.FOREGROUND_CHECK);

  let result1 = await check1.result;
  let result2 = await check2.result;
  Assert.ok(result1.succeeded, "Check 1 should have succeeded");
  Assert.ok(result2.succeeded, "Check 2 should have succeeded");
  Assert.equal(gUpdateCheckCount, 1, "Should only have made a single request");
});

add_task(async function testSameVersionBuildOrder() {
  const appVersion = Services.appinfo.version;
  const buildID = Services.appinfo.appBuildID;
  const earlierBuild = String(BigInt(buildID) - 1n).padStart(buildID.length, "0");
  const laterBuild = String(BigInt(buildID) + 1n).padStart(buildID.length, "0");
  const patches = getRemotePatchString({});

  for (const [candidate, accepted] of [
    [earlierBuild, false],
    [buildID, false],
    [laterBuild, true],
  ]) {
    gResponseBody = getRemoteUpdatesXMLString(
      getRemoteUpdateString({ appVersion, buildID: candidate }, patches)
    );
    const check = gUpdateChecker.checkForUpdates(gUpdateChecker.FOREGROUND_CHECK);
    const result = await check.result;
    Assert.ok(result.succeeded, "The update manifest was available");
    const update = await gAUS.selectUpdate(result.updates);
    Assert.equal(!!update, accepted, `Update selection for build ${candidate}`);
  }
});

add_task(async function finish() {
  stop_httpserver(doTestFinish);
});
