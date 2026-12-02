/* Any copyright is dedicated to the Public Domain.
 * http://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

do_get_profile();

const { CrashReports } = ChromeUtils.importESModule(
  "resource://gre/modules/CrashReports.sys.mjs"
);
const { NoemaFoxCrashIssue } = ChromeUtils.importESModule(
  "resource://gre/modules/NoemaFoxCrashIssue.sys.mjs"
);

add_setup(function () {
  const original = CrashReports.reportsDir;
  CrashReports.reportsDir = do_get_tempdir();
  registerCleanupFunction(() => {
    CrashReports.reportsDir = original;
  });
});

add_task(async function local_reports_from_both_capture_directories() {
  const pending = PathUtils.join(CrashReports.reportsDir.path, "pending");
  const profile = PathUtils.join(PathUtils.profileDir, "minidumps");
  await IOUtils.makeDirectory(pending);
  await IOUtils.makeDirectory(profile);
  const pendingId = "bf60dab4-23aa-4d65-bea5-4af18cb07c9f";
  const mainId = "bf60dab4-23aa-4d65-bea5-4af18cb07c90";
  const pendingDump = PathUtils.join(pending, pendingId + ".dmp");
  const mainDump = PathUtils.join(profile, mainId + ".dmp");
  await IOUtils.write(pendingDump, new Uint8Array());
  await IOUtils.write(mainDump, new Uint8Array());
  await IOUtils.setModificationTime(pendingDump, Date.now() - 60000);
  await IOUtils.writeJSON(PathUtils.join(pending, pendingId + ".extra"), {
    ProcessType: "tab",
  });
  await IOUtils.write(PathUtils.join(pending, "unrelated.dmp"), new Uint8Array());

  const reports = CrashReports.getReports();
  Assert.deepEqual(reports.map(report => report.id), [mainId, pendingId]);
  Assert.equal(await CrashReports.getProcessType(reports[1]), "tab");
  Assert.equal(await CrashReports.getProcessType(reports[0]), null);
  for (const report of reports) {
    await CrashReports.deleteReport(report);
  }
  Assert.deepEqual(CrashReports.getReports(), []);
  Assert.ok(await IOUtils.exists(PathUtils.join(pending, "unrelated.dmp")));
});

add_task(function process_annotation_is_allowlisted() {
  const privateValue = "https://private.example.test/account/";
  const body = NoemaFoxCrashIssue.buildDraft(privateValue);
  Assert.ok(body.includes("Process: unknown"));
  Assert.ok(!body.includes(privateValue));
  const form = new URL(NoemaFoxCrashIssue.getIssueURL(body));
  Assert.equal(form.origin, "https://github.com");
  Assert.equal(form.searchParams.get("body"), body);
});

add_task(async function only_expired_install_markers_are_pruned() {
  const expired = PathUtils.join(CrashReports.reportsDir.path, "InstallTime20200101");
  const current = PathUtils.join(CrashReports.reportsDir.path, "InstallTime20260101");
  await IOUtils.write(expired, new Uint8Array());
  await IOUtils.setModificationTime(expired, Date.now() - 120000);
  await IOUtils.write(current, new Uint8Array());

  await CrashReports.pruneInstallTimeFiles(60000);
  Assert.ok(!(await IOUtils.exists(expired)));
  Assert.ok(await IOUtils.exists(current));
});
