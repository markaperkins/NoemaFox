/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

window.addEventListener("DOMContentLoaded", () => {
  const main = document.getElementById("main");
  const restoreTab = document.getElementById("restoreTab");
  const viewCrashReports = document.getElementById("viewCrashReports");

  const title = new URL(document.documentURI).searchParams.get("d");
  if (title) {
    document.title = title;
  }

  RPMAddMessageListener("UpdateCount", message => {
    const hasMultiple = message.data.count > 1;
    main.setAttribute("multiple", hasMultiple);
    restoreTab.classList.toggle("primary", !hasMultiple);
  });

  RPMAddMessageListener("SetCrashReportAvailable", message => {
    viewCrashReports.hidden = !message.data.hasReport;
    document.dispatchEvent(new CustomEvent("AboutTabCrashedReady", { bubbles: true }));
  });

  for (const id of ["closeTab", "restoreTab", "restoreAll", "viewCrashReports"]) {
    document.getElementById(id).addEventListener("click", () => {
      RPMSendAsyncMessage(id);
    });
  }

  // Error pages do not receive ordinary load events.
  document.dispatchEvent(new CustomEvent("AboutTabCrashedLoad", { bubbles: true }));
  RPMSendAsyncMessage("Load");
}, { once: true });
