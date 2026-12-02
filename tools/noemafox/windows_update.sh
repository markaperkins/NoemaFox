#!/usr/bin/env bash
# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at https://mozilla.org/MPL/2.0/.

set -euo pipefail

if [ "$#" -ne 6 ]; then
  echo "Usage: bash $0 UNPACKED_WIN64_DIR MAR SIGNMAR NSS_DB RELEASE_TAG OUTPUT_DIR" >&2
  exit 2
fi

root=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/../.." && pwd)
build=$(realpath "$1")
mar=$(realpath "$2")
signmar=$(realpath "$3")
nss_db=$(realpath "$4")
tag=$5
output=$(realpath -m "$6")
if [[ ! -f "$build/noemafox.exe" || ! -f "$build/precomplete" ]]; then
  echo "Expected an unpacked NoemaFox Windows browser package." >&2
  exit 1
fi
if ! grep -Fxq 'ACCEPTED_MAR_CHANNEL_IDS=noemafox' < <(tr -d '\r' < "$build/update-settings.ini"); then
  echo "The Windows build does not use the NoemaFox MAR channel." >&2
  exit 1
fi

version=$(python3 - "$build/application.ini" <<'PY'
import configparser
import sys

ini = configparser.ConfigParser(interpolation=None)
with open(sys.argv[1], encoding="utf-8") as stream:
    ini.read_file(stream)
print(ini["App"]["Version"])
PY
)
if [[ ! "$version" =~ ^[0-9]+(\.[0-9]+)+$ ]]; then
  echo "Expected a stable NoemaFox release version." >&2
  exit 1
fi

stage=$(mktemp -d)
trap 'rm -rf -- "$stage"' EXIT
cp -a "$build" "$stage/noemafox"
mkdir -p "$output"
name="noemafox-${version}-win64.complete.mar"

MAR="$mar" MOZ_PRODUCT_VERSION="$version" MAR_CHANNEL_ID=noemafox \
  bash "$root/tools/update-packaging/make_full_update.sh" -q \
    "$stage/unsigned.mar" "$stage/noemafox"
test -s "$stage/unsigned.mar"
"$signmar" -d "sql:$nss_db" -n "NoemaFox MAR release" -s "$stage/unsigned.mar" "$stage/$name"

# Verify against the certificate actually built into NoemaFox using a separate
# NSS database containing the public certificate.
certutil -N -d "sql:$stage" --empty-password
certutil -A -d "sql:$stage" -n "NoemaFox MAR release" -t ",," \
  -i "$root/browser/branding/noemafox/update/release.der"
"$signmar" -d "sql:$stage" -n "NoemaFox MAR release" -v "$stage/$name"

python3 "$root/tools/noemafox/update_manifest.py" \
  --application-ini "$build/application.ini" --mar "$stage/$name" --tag "$tag" \
  --output "$stage/noemafox-update-win64.xml"
install -m 0644 "$stage/$name" "$stage/noemafox-update-win64.xml" "$output/"
