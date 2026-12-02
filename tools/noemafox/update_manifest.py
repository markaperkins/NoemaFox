#!/usr/bin/env python3
# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at https://mozilla.org/MPL/2.0/.

import argparse
import configparser
import hashlib
import re
import xml.etree.ElementTree as ET
from pathlib import Path
from urllib.parse import quote


def main():
    parser = argparse.ArgumentParser(description="Create a NoemaFox Windows update manifest.")
    parser.add_argument("--application-ini", type=Path, required=True)
    parser.add_argument("--mar", type=Path, required=True, help="Signed complete MAR")
    parser.add_argument("--tag", required=True)
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()

    ini = configparser.ConfigParser(interpolation=None)
    with args.application_ini.open(encoding="utf-8") as stream:
        ini.read_file(stream)
    app = ini["App"]
    if app["Name"].lower() != "noemafox" or app["RemotingName"] != "noemafox":
        parser.error("application.ini must belong to a NoemaFox release")
    if not re.fullmatch(r"[0-9]{14}", app["BuildID"]):
        parser.error("invalid application build ID")
    build_id = app["BuildID"].encode("ascii") + b"\0"
    for filename in ("noemafox.exe", "xul.dll"):
        binary = args.application_ini.with_name(filename)
        if not binary.is_file() or build_id not in binary.read_bytes():
            parser.error(f"{filename} does not contain the application build ID")
    if not args.mar.is_file() or not args.mar.stat().st_size:
        parser.error("signed MAR is missing or empty")
    if not re.fullmatch(r"v[0-9]+(?:\.[0-9]+)+(?:-r[0-9]+)?", args.tag):
        parser.error("expected a release tag such as v153.8.0 or v153.8.0-r2")
    if args.tag.removeprefix("v").split("-r", 1)[0] != app["Version"]:
        parser.error("the release tag must match the application's version")

    release = f"https://github.com/markaperkins/NoemaFox/releases/tag/{quote(args.tag)}"
    root = ET.Element("updates")
    update = ET.SubElement(
        root,
        "update",
        type="minor",
        displayVersion=app["Version"],
        appVersion=app["Version"],
        buildID=app["BuildID"],
        detailsURL=release,
    )
    with args.mar.open("rb") as stream:
        digest = hashlib.file_digest(stream, "sha512").hexdigest()
    ET.SubElement(
        update,
        "patch",
        type="complete",
        URL=f"{release.replace('/tag/', '/download/')}/{quote(args.mar.name)}",
        size=str(args.mar.stat().st_size),
        hashFunction="sha512",
        hashValue=digest,
    )
    ET.indent(root)
    ET.ElementTree(root).write(args.output, encoding="utf-8", xml_declaration=True)


if __name__ == "__main__":
    main()
