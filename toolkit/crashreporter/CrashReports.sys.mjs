/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

export const CrashReports = {
  reportsDir: Services.dirsvc.get("UAppData", Ci.nsIFile),

  getReports() {
    const pending = this.reportsDir.clone();
    pending.append("pending");
    const profile = Services.dirsvc.get("ProfD", Ci.nsIFile);
    profile.append("minidumps");
    const reports = [];
    for (const directory of [pending, profile]) {
      if (!directory.exists() || !directory.isDirectory()) {
        continue;
      }
      const entries = directory.directoryEntries;
      while (entries.hasMoreElements()) {
        const file = entries.nextFile;
        const match =
          /^([0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12})\.dmp$/i.exec(
            file.leafName
          );
        if (match && file.isFile() && !file.isSymlink()) {
          reports.push({
            id: match[1],
            base: PathUtils.join(directory.path, match[1]),
            date: file.lastModifiedTime,
          });
        }
      }
    }
    return reports.sort((a, b) => b.date - a.date);
  },

  async getProcessType(report) {
    try {
      const extras = report.base + ".extra";
      const stat = await IOUtils.stat(extras);
      if (stat.type === "regular" && stat.size <= 65536) {
        return (await IOUtils.readJSON(extras)).ProcessType ?? "browser";
      }
    } catch {
      // Some early crashes do not leave an annotations file.
    }
    return null;
  },

  /**
   * Deletes `InstallTime<BuildID>` marker files from the crash reports
   * directory whose last-modified time is older than `maxAgeMs`. Tolerates
   * a missing crash reports directory (e.g. on a fresh profile).
   *
   * @param {number} maxAgeMs Maximum age in milliseconds; files older than
   *                          this (relative to `Date.now()`) are removed.
   */
  async pruneInstallTimeFiles(maxAgeMs) {
    const threshold = Date.now() - maxAgeMs;
    let children;
    try {
      children = await IOUtils.getChildren(this.reportsDir.path);
    } catch (e) {
      if (!DOMException.isInstance(e) || e.name !== "NotFoundError") {
        throw e;
      }
      return;
    }

    for (const childPath of children) {
      if (!PathUtils.filename(childPath).startsWith("InstallTime")) {
        continue;
      }
      const stat = await IOUtils.stat(childPath);
      if (stat.lastModified < threshold) {
        await IOUtils.remove(childPath);
      }
    }
  },

  async deleteReport({ base }) {
    for (const suffix of [".dmp", ".extra", ".dmp.ignore", ".memory.json.gz"]) {
      await IOUtils.remove(base + suffix, { ignoreAbsent: true });
    }
  },
};
CrashReports.reportsDir.append("Crash Reports");
