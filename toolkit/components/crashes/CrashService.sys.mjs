/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

export function CrashService() {}

CrashService.prototype = Object.freeze({
  classID: Components.ID("{92668367-1b17-4190-86b2-1061b2179744}"),
  QueryInterface: ChromeUtils.generateQI(["nsICrashService", "nsIObserver"]),

  async addCrash(processType, crashType, id) {
    if (processType === Ci.nsIXULRuntime.PROCESS_TYPE_IPDLUNITTEST) {
      return;
    }

    const manager = Services.crashmanager;
    processType = manager.processTypes[processType];
    switch (crashType) {
      case Ci.nsICrashService.CRASH_TYPE_CRASH:
        crashType = manager.CRASH_TYPE_CRASH;
        break;
      case Ci.nsICrashService.CRASH_TYPE_HANG:
        crashType = manager.CRASH_TYPE_HANG;
        break;
      default:
        throw new Error("Unrecognized CRASH_TYPE: " + crashType);
    }

    let metadata;
    try {
      metadata = await IOUtils.readJSON(Services.appinfo.getExtraFileForID(id).path);
    } catch {
      metadata = {};
    }
    await manager.addCrash(processType, crashType, id, new Date(), metadata);
  },

  observe(subject, topic) {
    if (topic === "profile-after-change") {
      // Instantiate the local crash manager to schedule maintenance.
      Services.crashmanager;
    }
  },
});
