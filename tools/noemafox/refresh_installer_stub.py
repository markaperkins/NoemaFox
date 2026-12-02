# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at https://mozilla.org/MPL/2.0/.

"""Refresh the NoemaFox resources in the vendored Windows installer wrappers."""

import argparse
import ctypes
import shutil
import struct
import sys
import tempfile
from ctypes import wintypes
from pathlib import Path

RT_ICON = 3
RT_GROUP_ICON = 14
RT_VERSION = 16
RESOURCE_ID = 1
EN_US = 0x0409
LOAD_LIBRARY_AS_DATAFILE = 0x00000002
LOAD_LIBRARY_AS_IMAGE_RESOURCE = 0x00000020
ICON_HEADER = struct.Struct("<HHH")
ICON_FILE_ENTRY = struct.Struct("<BBBBHHII")
ICON_GROUP_ENTRY = struct.Struct("<BBBBHHIH")


def checked(result):
    if not result:
        raise ctypes.WinError(ctypes.get_last_error())
    return result


class Resources:
    def __init__(self):
        self.kernel = ctypes.WinDLL("kernel32", use_last_error=True)
        pointer = ctypes.c_void_p
        handle, dword, word = wintypes.HANDLE, wintypes.DWORD, wintypes.WORD
        boolean, string = wintypes.BOOL, wintypes.LPCWSTR
        self.load = self.bind("LoadLibraryExW", handle, string, handle, dword)
        self.find = self.bind("FindResourceExW", handle, handle, pointer, pointer, word)
        self.load_resource = self.bind("LoadResource", handle, handle, handle)
        self.lock = self.bind("LockResource", pointer, handle)
        self.size = self.bind("SizeofResource", dword, handle, handle)
        self.free = self.bind("FreeLibrary", boolean, handle)
        self.begin = self.bind("BeginUpdateResourceW", handle, string, boolean)
        self.update = self.bind(
            "UpdateResourceW", boolean, handle, pointer, pointer, word, pointer, dword
        )
        self.end = self.bind("EndUpdateResourceW", boolean, handle, boolean)

    def bind(self, name, result, *arguments):
        function = getattr(self.kernel, name)
        function.restype = result
        function.argtypes = arguments
        return function

    def read(self, path, kind, identifier=RESOURCE_ID):
        module = checked(
            self.load(
                str(path), None, LOAD_LIBRARY_AS_DATAFILE | LOAD_LIBRARY_AS_IMAGE_RESOURCE
            )
        )
        try:
            resource = checked(self.find(module, kind, identifier, EN_US))
            address = checked(self.lock(checked(self.load_resource(module, resource))))
            return ctypes.string_at(address, checked(self.size(module, resource)))
        finally:
            self.free(module)

    def write(self, path, changes):
        handle = checked(self.begin(str(path), False))
        commit = False
        try:
            for (kind, identifier), data in changes.items():
                buffer = ctypes.create_string_buffer(data) if data is not None else None
                checked(
                    self.update(handle, kind, identifier, EN_US, buffer, len(data or b""))
                )
            commit = True
        finally:
            checked(self.end(handle, not commit))


def make_icon_resources(icon_data):
    reserved, icon_type, count = ICON_HEADER.unpack_from(icon_data)
    directory_end = ICON_HEADER.size + count * ICON_FILE_ENTRY.size
    if reserved != 0 or icon_type != 1 or count == 0 or directory_end > len(icon_data):
        raise ValueError("Invalid installer icon directory")

    group = bytearray(icon_data[: ICON_HEADER.size])
    frames = {}
    for identifier in range(1, count + 1):
        entry = ICON_FILE_ENTRY.unpack_from(
            icon_data, ICON_HEADER.size + (identifier - 1) * ICON_FILE_ENTRY.size
        )
        image_size, image_offset = entry[-2:]
        image_end = image_offset + image_size
        if image_size == 0 or image_offset < directory_end or image_end > len(icon_data):
            raise ValueError("Invalid installer icon image")
        group.extend(ICON_GROUP_ENTRY.pack(*entry[:-1], identifier))
        frames[identifier] = icon_data[image_offset:image_end]
    return bytes(group), frames


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("setup", type=Path, help="Branded NSIS setup.exe")
    parser.add_argument("--output-directory", type=Path)
    args = parser.parse_args()
    if sys.platform != "win32":
        parser.error("Refreshing the checked-in wrappers requires Windows")

    tree = Path(__file__).resolve().parents[2]
    original = tree / "other-licenses" / "7zstub" / "firefox"
    branding = tree / "browser" / "branding" / "noemafox"
    output = args.output_directory or branding / "installer-sfx"
    output.mkdir(parents=True, exist_ok=True)

    resources = Resources()
    version = resources.read(args.setup.resolve(strict=True), RT_VERSION)
    if "NoemaFox".encode("utf-16le") not in version:
        parser.error("The supplied setup.exe does not contain NoemaFox branding")
    group, frames = make_icon_resources((branding / "firefox64.ico").read_bytes())

    wrappers = ("7zSD.Win32.sfx", "7zSD.ARM64.sfx")
    with tempfile.TemporaryDirectory(dir=output) as temporary:
        staged = Path(temporary)
        for filename in wrappers:
            upstream = original / filename
            old_group = resources.read(upstream, RT_GROUP_ICON)
            old_ids = {
                entry[-1]
                for entry in ICON_GROUP_ENTRY.iter_unpack(old_group[ICON_HEADER.size :])
            }
            changes = {
                (RT_ICON, identifier): None for identifier in old_ids - frames.keys()
            }
            changes.update(
                {(RT_ICON, identifier): data for identifier, data in frames.items()}
            )
            changes[RT_GROUP_ICON, RESOURCE_ID] = group
            changes[RT_VERSION, RESOURCE_ID] = version
            target = staged / filename
            shutil.copyfile(upstream, target)
            resources.write(target, changes)
        for filename in wrappers:
            (staged / filename).replace(output / filename)


if __name__ == "__main__":
    main()
