/* Any copyright is dedicated to the Public Domain.
 * http://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

add_task(async function local_crash_report_requires_review() {
  await SpecialPowers.pushPrefEnv({
    set: [["browser.crashReports.unsubmittedCheck.autoSubmit2", true]],
  });

  const privateURL = "https://private.example.test/account";
  const id = Services.uuid.generateUUID().toString().slice(1, -1);
  const directory = PathUtils.join(PathUtils.profileDir, "minidumps");
  await IOUtils.makeDirectory(directory);
  const dump = PathUtils.join(directory, id + ".dmp");
  const extra = PathUtils.join(directory, id + ".extra");
  await IOUtils.write(dump, new Uint8Array());
  await IOUtils.writeJSON(extra, {
    ProcessType: "tab",
    URL: privateURL,
    Comments: "Private notes",
  });
  registerCleanupFunction(async () => {
    await IOUtils.remove(dump, { ignoreAbsent: true });
    await IOUtils.remove(extra, { ignoreAbsent: true });
  });

  await BrowserTestUtils.withNewTab(
    { gBrowser, url: "about:crashes" },
    async browser => {
      const doc = browser.contentDocument;
      const preview = doc.getElementById("reportPreview");
      const link = doc.getElementById("openIssue");
      Assert.ok(preview.hidden, "The issue summary starts hidden");
      Assert.ok(!link.hasAttribute("href"), "Opening the page creates no issue link");

      doc.querySelector("tbody button").click();
      await TestUtils.waitForCondition(() => !preview.hidden);
      const draft = new URL(link.href);
      const summary = draft.searchParams.get("body");
      Assert.equal(draft.origin, "https://github.com");
      Assert.equal(draft.pathname, "/markaperkins/NoemaFox/issues/new");
      Assert.equal(summary, doc.getElementById("issueText").value);
      Assert.ok(summary.includes("Process: content"));
      for (const privateValue of [privateURL, "Private notes", id, directory]) {
        Assert.ok(!summary.includes(privateValue), "Private data stays local");
      }
      Assert.ok(await IOUtils.exists(dump), "The local dump remains available");
    }
  );
});
