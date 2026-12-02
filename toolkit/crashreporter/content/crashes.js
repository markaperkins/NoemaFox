/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

"use strict";

const { CrashReports } = ChromeUtils.importESModule(
  "resource://gre/modules/CrashReports.sys.mjs"
);
const { NoemaFoxCrashIssue } = ChromeUtils.importESModule(
  "resource://gre/modules/NoemaFoxCrashIssue.sys.mjs"
);

window.addEventListener("DOMContentLoaded", async () => {
  const reports = CrashReports.getReports();
  const table = document.querySelector("table");
  const emptyMessage = document.getElementById("noReports");
  const preview = document.getElementById("reportPreview");
  const body = document.getElementById("issueText");
  const issueLink = document.getElementById("openIssue");
  const dateFormat = new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });

  let selectedReport;
  table.hidden = !reports.length;
  emptyMessage.hidden = !!reports.length;
  for (const report of reports) {
    const row = document.querySelector("tbody").insertRow();
    row.insertCell().textContent = dateFormat.format(report.date);
    const review = document.createElement("button");
    document.l10n.setAttributes(review, "noemafox-crashes-review");
    row.insertCell().append(review);
    review.addEventListener("click", async () => {
      selectedReport = report;
      preview.hidden = true;
      const processType = await CrashReports.getProcessType(report);
      if (selectedReport !== report) {
        return;
      }
      body.value = NoemaFoxCrashIssue.buildDraft(processType);
      issueLink.href = NoemaFoxCrashIssue.getIssueURL(body.value);
      preview.hidden = false;
      body.focus();
    });
  }
});
