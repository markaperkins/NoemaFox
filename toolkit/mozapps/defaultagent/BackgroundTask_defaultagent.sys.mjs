/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { EXIT_CODE } from "resource://gre/modules/BackgroundTasksManager.sys.mjs";

export function runBackgroundTask(commandLine) {
  const command = commandLine.getArgument(0);
  if (command !== "uninstall" && command !== "unregister-task") {
    return EXIT_CODE.NOT_FOUND;
  }

  const agent = Cc["@mozilla.org/default-agent;1"].getService(Ci.nsIDefaultAgent);
  const token = commandLine.getArgument(1);
  if (command === "uninstall") {
    agent.uninstall(token);
  } else {
    agent.unregisterTask(token);
  }
  return EXIT_CODE.SUCCESS;
}
