# Building and publishing NoemaFox

Build Windows x64 and Linux amd64 from the same NoemaFox source revision. Before a security release, compare the current base with the newest supported ESR tag, integrate the upstream fixes, and review both registries for features or artwork that have returned. Use the upstream ESR version files for the browser version. Set `MOZ_BUILD_DATE` to one fresh 14-digit UTC timestamp and keep it set through `mach build`, `mach package`, and any locale repacks so the executable and package use the same build ID. The Windows full installer appears under the object directory’s `dist` directory. Locale repacks use the NoemaFox package in that directory. Pass `ZIP_IN` to the repack target if the native package is elsewhere.

Package the English release before starting other locale repacks. To reuse an object directory after a repack, restore its default locale with `make -C "$objdir/toolkit/locales" misc AB_CD=en-US IS_LANGUAGE_REPACK=1`, using the build environment’s Make executable. Check that `dist/bin/default.locale` contains `en-US` before packaging or running the English browser tests.

Native Windows packaging applies the NoemaFox icon and the current NSIS version information to the self-extracting wrapper. If the vendored wrapper or brand artwork changes, use `python tools/noemafox/refresh_installer_stub.py <path-to-branded-setup.exe>` on Windows to refresh the checked-in wrappers used by cross-builds. Check the outer installer's file properties as well as the setup wizard's artwork.

On Windows, unpack the Windows x64 archive into an isolated staging directory. From a build host that has `mar`, an NSS-enabled `signmar`, and `certutil`, run the following command. The NSS database must contain the release signing key under the nickname `NoemaFox MAR release`. The script verifies the signed update against the certificate checked into the browser branding directory and writes the update manifest only after verification.

```sh
bash tools/noemafox/windows_update.sh \
  "$unpacked_windows_package" "$mar" "$signmar" "$nss_db" "$tag" "$release_dir"
```

On Linux, the standalone browser archive is the input to the Debian package script. It installs the launcher and icons, registers desktop alternatives, and leaves update management to APT. Build the signed APT archive from that package and the release key whose public part ships in Noema.

```sh
python3 tools/noemafox/package_linux.py "$linux_package_archive" "$release_dir"
bash tools/noemafox/apt_repository.sh \
  "$deb_package" "$apt_key_fingerprint" "$apt_passphrase_file" "$release_dir/noemafox-apt-site.tar"
```

Assemble the stable GitHub release as a draft first. Package from clean browser resource staging directories so an incremental build cannot retain files removed from source. Include the full Windows installer, complete `.mar`, `noemafox-update-win64.xml`, `.deb`, and `noemafox-apt-site.tar`. Upload the manifest and the exact archive it names in the same release. The archive URL is pinned to the release tag, while the browser uses GitHub’s latest stable release to locate the manifest. Windows accepts a revision of the same ESR version when its build ID is newer than the installed build. The APT publishing workflow verifies the index and package hashes before deploying the archive to GitHub Pages. Keep the signing keys outside the repository and the build and release artifacts.

Before publishing, check a clean install, an upgrade, and uninstall on both operating systems. Use an isolated profile to verify signed add-on installation and normal browsing. After publishing, check that a previous Windows build receives the signed update, that APT can install and upgrade the Linux package using the NoemaFox public key, and that a clean Noema image can start the browser from the dock.
