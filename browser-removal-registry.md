# NoemaFox browser removal registry

This registry defines the strip-down pass for the Firefox ESR 153.8.0 baseline. Every entry starts as **pending approval**. Use the registry to review the scope before changing the browser, then record the changes and verification for each entry. A feature is removed when its implementation and UI are absent from the shipped application and the application can no longer download its models, activate it through a preference or rollout, or contact services on its behalf. Shared components need an audit so the resulting build still supports the browser features and add-ons that depend on them.

## Mozilla services and promotion

| Feature to remove | Scope | How to verify |
| --- | --- | --- |
| Built-in Firefox VPN | Remove the in-browser IP protection product, toolbar entry, onboarding, settings, per-site controls, and service integration. | Inspect an eligible fresh profile and the packaged resources. Confirm there are no VPN rollout, enrollment, or proxy service requests. |
| Firefox Sync | Remove Sync engines, setup and account surfaces used by Sync, device pairing, and send-tab flows tied to Sync. Audit shared Mozilla account code for other consumers before removing it. | Check startup, menus, Settings, and tab actions. Confirm a fresh profile makes no account or Sync requests for these flows. |
| Mozilla telemetry and usage reporting | Remove browser analytics submission, including Glean and legacy telemetry upload paths, daily usage pings, scheduled uploads, and product data collection prompts. Audit platform-specific helpers as well as the main process. | Exercise first run, normal browsing, background jobs, and shutdown. Inspect the package and network activity for reporting code, jobs, and endpoints. |
| Firefox Studies and product experiments | Remove the paths for enrolling in Firefox Studies and receiving product experiments or promotional rollouts. Audit Nimbus, Normandy, Firefox Labs experiments, and Remote Improvements for their individual consumers. | Check for study and experiment enrollment, related settings, and feature activation from remote configuration. Exercise security-related Remote Settings collections independently. |
| Mozilla crash reporting | Remove the Mozilla reporter UI, crash submission paths, and endpoints. The planned NoemaFox replacement is a local crash summary that the user can review and submit as a GitHub issue. | Use a controlled crash and restart on each platform to check for Mozilla reporting UI and traffic. When the replacement is implemented, verify the review step and inspect the issue payload. |
| Sponsored new-tab content | Remove sponsored shortcuts and recommendations, placement and campaign code specific to ads, and impression and click reporting for sponsorship. | Open a new tab in a fresh profile, inspect packaged assets, and confirm the page neither fetches sponsored placements nor reports ad activity. |
| Search suggestions and Firefox Suggest | Remove search-engine suggestions, trending queries, and Mozilla suggestion providers that surface results as the user types. Include the address bar and any other built-in search boxes that offer these suggestions. | Type in each search surface without submitting and check that no suggestion request or suggestion result appears. Submit a search to check the ordinary search path. |

## Firefox AI features

| Feature to remove | Scope | How to verify |
| --- | --- | --- |
| Sidebar chatbot | Remove the chatbot panel, provider integrations, onboarding, and context-menu or sidebar actions that send page content or selected text to a provider. | Inspect the sidebar and page menus and check for chatbot services and provider resources in the build. |
| Smart Window | Remove Mozilla’s assistant and window mode, including assistant-backed page and tab queries, history access, memories, smart form filling, and page monitoring. | Inspect new-window actions, settings, and the package for Smart Window components. Check that the browser never initiates contact with its assistant or memory services. |
| Page translation | Remove the built-in translation UI, language-pack and model download paths, and the page translation implementation. | Open a page in a different language and inspect the package and network activity for translation components and downloads. |
| AI-generated PDF image alt text | Remove image description generation and its model integration from the bundled PDF editor. | Add an image to a PDF and confirm no generated description, model download, or AI prompt occurs. Check that manual PDF editing still works. |
| Smart tab grouping | Remove suggested group names, related-tab recommendations, and the models and integrations used to generate them. | Make and edit a tab group, check for suggested names and related tabs, and exercise manual tab grouping. |
| AI link-preview summaries | Remove generated key points and the summary model integration used by link previews. | Trigger a link preview where supported and inspect the UI, model downloads, and packaged code for summary generation. |
| On-device speech recognition | Remove Firefox’s optional on-device speech recognition implementation and associated models and controls. Check the engine and Web Speech API wiring on the ESR baseline. | Inspect the shipped resources and exercise a supported site flow to confirm it cannot start Firefox’s on-device recognizer or fetch its models. |
| Semantic history search | Remove the meaning-based address-bar history index, embedding model, and result provider. | Use a seeded browsing history to check for semantic matches, then inspect the package and profile for model and index creation. |
| AI-generated widgets | Remove Widget Studio, its AI generation backend integration, and the Firefox Labs entry used to enable it. | Check Firefox Labs and the new-tab page for widget generation entry points, and inspect packaged resources for the generator. |

## Review and verification

Check each entry against the selected ESR source before patching it. Mozilla documents features across desktop releases and experiments, so the selected baseline may already omit some entries. Record whether the code is present in the source and eligible for packaging. For components shared by several features, trace remaining users before removing anything.

Run the feature checks against packaged Windows and Linux builds with fresh profiles. Also exercise signed add-on installation and updates for uBlock Origin and LastPass, browser updates for the applicable platform, tracking protection, and security data feeds such as certificate revocation and add-on blocklists. Repeat the removal checks after each ESR update so a restored module, model download, or rollout can be caught before release.

One product decision is still open. Should ordinary address-bar matches from local bookmarks, browsing history, and open tabs also go away? The search suggestions row covers network suggestions and Firefox Suggest, and the semantic history search row explicitly covers the AI-generated matches.

## Upstream references

- [Firefox ESR source](https://github.com/mozilla-firefox/firefox/tree/FIREFOX_153_8_0esr_RELEASE)
- [Firefox AI controls](https://support.mozilla.org/en-US/kb/firefox-ai-controls) and [enterprise AI policy inventory](https://firefox-admin-docs.mozilla.org/reference/policies/aicontrols/)
- [Firefox background connections](https://support.mozilla.org/en-US/kb/how-stop-firefox-making-automatic-connections), [Firefox Suggest](https://support.mozilla.org/en-US/kb/firefox-suggest), and [Remote Settings](https://firefox-source-docs.mozilla.org/services/settings/index.html)
