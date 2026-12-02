#!/usr/bin/env bash
# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at https://mozilla.org/MPL/2.0/.

set -euo pipefail

if [ "$#" -ne 4 ]; then
  echo "Usage: bash $0 PACKAGE.deb SIGNING_FINGERPRINT PASSPHRASE_FILE OUTPUT.tar" >&2
  exit 2
fi

package=$(realpath "$1")
key=$2
passphrase=$(realpath "$3")
output=$(realpath -m "$4")
if [[ $(dpkg-deb -f "$package" Package) != noemafox ||
      $(dpkg-deb -f "$package" Architecture) != amd64 ]]; then
  echo "Expected an amd64 noemafox Debian package." >&2
  exit 1
fi

stage=$(mktemp -d)
trap 'rm -rf -- "$stage"' EXIT
install -d "$stage/pool/main/n/noemafox" "$stage/dists/noema/main/binary-amd64"
install -m 0644 "$package" "$stage/pool/main/n/noemafox/"

(
  cd "$stage"
  dpkg-scanpackages --arch amd64 pool /dev/null > dists/noema/main/binary-amd64/Packages
  gzip -n -k dists/noema/main/binary-amd64/Packages
  cd dists/noema
  {
    printf 'Origin: Noema\nLabel: NoemaFox\nSuite: noema\nCodename: noema\n'
    printf 'Date: %s\nArchitectures: amd64\nComponents: main\n' "$(date -Ru)"
    printf 'Description: NoemaFox signed browser updates\n'
    printf 'SHA256:\n'
    for index in main/binary-amd64/Packages{,.gz}; do
      digest=$(sha256sum "$index")
      printf ' %s %s %s\n' "${digest%% *}" "$(wc -c < "$index")" "$index"
    done
  } > Release

  gpg_cmd=(gpg --batch --yes --pinentry-mode loopback --passphrase-file "$passphrase"
           --local-user "$key" --digest-algo SHA256)
  "${gpg_cmd[@]}" --clearsign --output InRelease Release
  "${gpg_cmd[@]}" --detach-sign --output Release.gpg Release
)

touch "$stage/.nojekyll"
tar --create --file "$output" --directory "$stage" .nojekyll dists pool
