# NoemaFox

NoemaFox is the Firefox-based browser for Noema, an AI-centric remix of Ubuntu. It is also meant to be a daily browser on Windows. The two builds should feel like the same browser, with Noema’s dark blue-charcoal surfaces, restrained mint accents, an original geometric fox mark, and a quiet new-tab page. Each installation starts with its own profile so it can sit alongside Firefox and start fresh.

The project begins with Firefox Extended Support Release (ESR) 153.8.0, tagged [`FIREFOX_153_8_0esr_RELEASE`](https://github.com/mozilla-firefox/firefox/tree/FIREFOX_153_8_0esr_RELEASE). Staying close to Gecko and Firefox’s extension APIs gives us a practical way to bring in Mozilla’s security fixes and keep the Firefox add-ons people already rely on. uBlock Origin and LastPass are the first compatibility checks. Both should install from Mozilla Add-ons and update normally on Windows and Linux.

The first development pass makes room for Noema’s own features. NoemaFox has a fresh profile, its own artwork and theme, and a bundled New Tab page. The desktop build drops Mozilla’s VPN, Sync, sponsored New Tab placements, search suggestions, usage uploads, and the AI features listed in the [removal registry](browser-removal-registry.md). Local crash recovery is still available. The crash page lets you preview a short summary and open a GitHub issue draft that you can review and submit. The [rebrand registry](browser-rebrand-registry.md) records the new identity, artwork, platform registrations, and release checks.

One of the first NoemaFox features will be browser-native agent control. The idea is to give an agent a tab and a cursor of its own so it can navigate and interact with pages while you keep using your computer. An early test will check whether an agent can work in its tab while the browser is covered or minimized, on both operating systems.

NoemaFox takes security patches by updating its ESR source and rebuilding both packages. A stable GitHub release supplies the Windows update manifest and the signed archive it points to. On Noema and Ubuntu, APT checks the NoemaFox archive signature and handles browser updates with the rest of the system. The [release instructions](tools/noemafox/README.md) describe how to build and verify both packages. For setting up a build machine, start with Mozilla’s [Windows build guide](https://firefox-source-docs.mozilla.org/setup/windows_build.html) or [Linux build guide](https://firefox-source-docs.mozilla.org/setup/linux_build.html).

The upstream source and its license notices remain in this repository. See the [licensing notice](LICENSE), the [full license texts](toolkit/content/license.html), and notices for individual files and dependencies.

The [browser help](tools/noemafox/browser-help.md) covers privacy controls, password alerts, PDF editing, and setting NoemaFox as your default on Windows.
