/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { AppConstants } from "resource://gre/modules/AppConstants.sys.mjs";

const issueForm = "https://github.com/markaperkins/NoemaFox/issues/new";
const processNames = new Map([
  ["browser", "browser"],
  ["main", "browser"],
  ["content", "content"],
  ["tab", "content"],
  ["gpu", "gpu"],
  ["rdd", "rdd"],
  ["socket", "socket"],
  ["utility", "utility"],
  ["gmplugin", "plugin"],
]);

export const NoemaFoxCrashIssue = {
  buildDraft(processType) {
    const { appBuildID, version, XPCOMABI } = Services.appinfo;
    const process = processNames.get(processType) ?? "unknown";
    return [
      "## Crash summary",
      "",
      `NoemaFox: ${version}`,
      `Build: ${appBuildID}`,
      `Platform: ${AppConstants.platform} (${XPCOMABI})`,
      `Process: ${process}`,
      "",
      "## What happened?",
      "",
      "Describe what you were doing when the crash occurred.",
    ].join("\n");
  },

  getIssueURL(body) {
    const url = new URL(issueForm);
    url.searchParams.set("title", "NoemaFox crash");
    url.searchParams.set("body", body);
    return url.href;
  },
};
