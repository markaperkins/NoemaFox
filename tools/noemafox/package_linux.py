#!/usr/bin/env python3
# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at https://mozilla.org/MPL/2.0/.

import argparse
import configparser
import gzip
import os
import re
import shutil
import subprocess
import tarfile
import tempfile
from pathlib import Path
from string import Template


ROOT = Path(__file__).resolve().parents[2]
TEMPLATES = ROOT / "browser" / "installer" / "linux" / "app" / "debian"
RUNTIME_DEPENDENCIES = (
    "libasound2t64, libdbus-1-3, libgbm1, libgtk-3-0t64, libnss3, libstdc++6"
)


def main():
    parser = argparse.ArgumentParser(description="Package a Linux NoemaFox build for Ubuntu.")
    parser.add_argument("input", type=Path, help="Tar archive from mach package")
    parser.add_argument("output", type=Path, help="Output directory")
    args = parser.parse_args()
    if subprocess.check_output(["dpkg", "--print-architecture"], text=True).strip() != "amd64":
        parser.error("the NoemaFox package is built on amd64")
    output = args.output.resolve()
    output.mkdir(parents=True, exist_ok=True)

    with tempfile.TemporaryDirectory(prefix="noemafox-deb-") as temporary:
        work = Path(temporary)
        package = work / "package"
        install = package / "usr" / "lib" / "noemafox"
        install.parent.mkdir(parents=True)
        with tarfile.open(args.input) as archive:
            archive.extractall(work, filter="data")
        extracted = work / "noemafox"

        ini = configparser.ConfigParser(interpolation=None)
        with (extracted / "application.ini").open(encoding="utf-8") as stream:
            ini.read_file(stream)
        app = ini["App"]
        if app["Name"].lower() != "noemafox" or app["RemotingName"] != "noemafox":
            parser.error("input is not a NoemaFox release package")
        if not re.fullmatch(r"[0-9]+(?:\.[0-9]+)+", app["Version"]):
            parser.error("expected a stable NoemaFox version")
        if not re.fullmatch(r"[0-9]{14}", app["BuildID"]):
            parser.error("invalid application build ID")
        if "AppUpdate" in ini or (extracted / "updater").exists():
            parser.error("rebuild the Linux archive with package-managed updates")
        extracted.rename(install)

        variables = {
            "PKG_NAME": "noemafox",
            "PKG_INSTALL_PATH": "usr/lib/noemafox",
            "APP_EXECUTABLE": "noemafox",
            "DISPLAY_NAME": "NoemaFox",
            "MANPAGE_DATE": f"{app['BuildID'][:4]}-{app['BuildID'][4:6]}-{app['BuildID'][6:8]}",
        }
        desktop = package / "usr" / "share" / "applications" / "noemafox.desktop"
        desktop.parent.mkdir(parents=True)
        shutil.copyfile(TEMPLATES / "noemafox.desktop", desktop)
        for line in Template((TEMPLATES / "links.in").read_text()).substitute(variables).splitlines():
            target_name, link_name = line.split()
            target = package / target_name
            link = package / link_name
            if not target.is_file():
                parser.error(f"missing file for desktop integration: {target_name}")
            link.parent.mkdir(parents=True, exist_ok=True)
            link.symlink_to(os.path.relpath(target, link.parent))

        (install / "is-packaged-app").touch()
        distribution = install / "distribution"
        distribution.mkdir(exist_ok=True)
        shutil.copyfile(TEMPLATES / "distribution.ini", distribution / "distribution.ini")
        prefs = install / "defaults" / "pref"
        prefs.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(TEMPLATES / "package-prefs.js", prefs / "package-prefs.js")
        docs = package / "usr" / "share" / "doc" / "noemafox"
        docs.mkdir(parents=True)
        shutil.copyfile(ROOT / "LICENSE", docs / "copyright")
        manpage = package / "usr" / "share" / "man" / "man1" / "noemafox.1.gz"
        manpage.parent.mkdir(parents=True)
        manual = Template((TEMPLATES / "manpage.1.in").read_text()).substitute(variables)
        manpage.write_bytes(gzip.compress(manual.encode("utf-8"), mtime=0))

        control = package / "DEBIAN"
        control.mkdir()
        for name in ("postinst", "prerm"):
            script = control / name
            template = Template((TEMPLATES / f"{name}.in").read_text())
            script.write_text(template.substitute(variables), encoding="utf-8")
            script.chmod(0o755)
        version = f"{app['Version']}-1.{app['BuildID']}"
        metadata = (
            f"Package: noemafox\nVersion: {version}\nArchitecture: amd64\n"
            "Maintainer: Noema <markaperkins@users.noreply.github.com>\n"
            "Section: web\nPriority: optional\nProvides: gnome-www-browser, www-browser\n"
            f"Depends: {RUNTIME_DEPENDENCIES}\n"
            "Homepage: https://github.com/markaperkins/NoemaFox\n"
            "Description: NoemaFox web browser for the Noema desktop\n"
            " NoemaFox is a privacy-focused Gecko browser for Noema and Ubuntu.\n"
        )
        (control / "control").write_text(metadata, encoding="utf-8")
        destination = output / f"noemafox_{version}_amd64.deb"
        subprocess.run(["dpkg-deb", "--root-owner-group", "--build", package, destination], check=True)


if __name__ == "__main__":
    main()
