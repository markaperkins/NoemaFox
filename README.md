# NoemaFox

NoemaFox is the Firefox-based browser for Noema, an AI-centric remix of Ubuntu. It is also meant to be a daily browser on Windows. The two builds should feel like the same browser, with Noema’s dark blue-charcoal surfaces, restrained mint accents, an original geometric fox mark, and a quiet new-tab page. Each installation starts with its own profile so it can sit alongside Firefox and start fresh.

The project begins with Firefox Extended Support Release (ESR) 153.8.0, tagged [`FIREFOX_153_8_0esr_RELEASE`](https://github.com/mozilla-firefox/firefox/tree/FIREFOX_153_8_0esr_RELEASE). Staying close to Gecko and Firefox’s extension APIs gives us a practical way to bring in Mozilla’s security fixes and keep the Firefox add-ons people already rely on. uBlock Origin and LastPass are the first compatibility checks. Both should install from Mozilla Add-ons and update normally on Windows and Linux.

The first development pass will make room for Noema’s own features. The [removal registry](browser-removal-registry.md) records which Firefox features are slated to come out of the build and how we’ll check that each one is gone. That includes the built-in VPN, Firefox Sync, sponsored new-tab content, search suggestions, Mozilla’s data collection and crash submission, and the AI features we intend to replace with Noema’s own work. The removal and rebranding work is underway. The registries track what has changed in the source and what still needs verification on Windows and Linux.

One of the first NoemaFox features will be browser-native agent control. The idea is to give an agent a tab and a cursor of its own so it can navigate and interact with pages while you keep using your computer. An early test will check whether an agent can work in its tab while the browser is covered or minimized, on both operating systems.

NoemaFox will rebuild from supported Firefox ESR releases as security updates arrive. GitHub is the intended release and build automation home. The plan is for Windows to receive signed browser updates and for Noema to update its Linux package through APT. For work on the current baseline, start with Mozilla’s [Windows build guide](https://firefox-source-docs.mozilla.org/setup/windows_build.html) or [Linux build guide](https://firefox-source-docs.mozilla.org/setup/linux_build.html) and use the project’s existing `mach` tooling.

The upstream source and its license notices remain in this repository. See the [licensing notice](LICENSE), the [full license texts](toolkit/content/license.html), and notices for individual files and dependencies.
