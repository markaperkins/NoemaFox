/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// We use importESModule here instead of static import so that
// the Karma test environment won't choke on this module. This
// is because the Karma test environment already stubs out
// AppConstants, and overrides importESModule to be a no-op (which
// can't be done for a static import statement).

// eslint-disable-next-line mozilla/use-static-import
const { AppConstants } = ChromeUtils.importESModule(
  "resource://gre/modules/AppConstants.sys.mjs"
);

const isMSIX =
  AppConstants.platform === "win" &&
  Services.sysinfo.getProperty("hasWinPackageId", false);

const MESSAGES = () => [
  {
    weight: 100,
    id: "FEATURE_CALLOUT_EMBEDDED_LINKS_TEST",
    template: "feature_callout",
    description: "Test embedded links in above_button_content paragraphs",
    content: {
      id: "FEATURE_CALLOUT_EMBEDDED_LINKS_TEST",
      template: "multistage",
      backdrop: "transparent",
      transitions: false,
      disableHistoryUpdates: true,
      metrics: "block",
      screens: [
        {
          id: "FEATURE_CALLOUT_EMBEDDED_LINKS_TEST",
          anchors: [
            {
              selector: "#PanelUI-menu-button",
              panel_position: {
                anchor_attachment: "bottomcenter",
                callout_attachment: "topright",
              },
            },
          ],
          content: {
            position: "callout",
            title: {
              raw: "I'm an example of embedded links",
              marginInline: "0 42px",
            },
            above_button_content: [
              {
                type: "text",
                text: [
                  "Read the release notes ",
                  {
                    raw: {
                      $l10n: {
                        id: "id",
                        text: "here",
                        comment: "text",
                      },
                    },
                    href: "https://github.com/markaperkins/NoemaFox/releases",
                    where: "tabshifted",
                  },
                  ", or open ",
                  {
                    raw: "settings",
                    link_key: "settings",
                  },
                  ".",
                ],
                textAlign: "start",
                fontSize: "0.8125em",
                marginBlock: "0",
              },
            ],
            settings: {
              action: {
                type: "OPEN_ABOUT_PAGE",
                data: {
                  args: "preferences",
                  where: "tab",
                },
              },
            },
            dismiss_button: {
              action: {
                dismiss: true,
              },
            },
          },
        },
      ],
    },
    targeting: 'providerCohorts.panel_local_testing == "SHOW_TEST"',
    groups: [],
    provider: "panel_local_testing",
  },
  {
    id: "WRITE_IN_MICROSURVEY_TEST",
    template: "feature_callout",
    groups: [],
    content: {
      id: "WRITE_IN_MICROSURVEY_TEST",
      template: "multistage",
      backdrop: "transparent",
      transitions: false,
      write_in_microsurvey: true,
      screens: [
        {
          id: "WRITE_IN_MICROSURVEY_TEST_SCREEN_1",
          force_hide_steps_indicator: true,
          anchors: [
            {
              selector: "hbox#browser",
              no_open_on_anchor: true,
              hide_arrow: true,
              panel_position: {
                anchor_attachment: "bottomright",
                callout_attachment: "bottomright",
                offset_y: -24,
                offset_x: -20,
              },
            },
          ],
          content: {
            position: "callout",
            width: "312px",
            padding: 24,
            title_logo: {
              imageURL: "chrome://branding/content/about-logo.png",
              alignment: "top",
            },
            title: {
              raw: "Feedback on this feature",
            },
            subtitle: {
              raw: "Is there anything you'd like to add? (optional)",
              fontSize: "0.9375em",
            },
            tiles: {
              type: "textarea",
              data: {
                id: "feature-feedback",
                character_limit: 1000,
                rows: 4,
              },
            },
            above_button_content: [
              {
                type: "text",
                text: {
                  raw: "Note: Do not include personal information.",
                  color: "var(--text-color-deemphasized)",
                  fontSize: "0.6875em",
                  textAlign: "start",
                  marginBlock: "-4px",
                },
              },
            ],
            secondary_button: {
              label: { raw: "Submit" },
              style: "primary",
              action: {
                type: "MULTI_ACTION",
                collectTextInput: true,
                data: { actions: [] },
              },
              disabled: "hasTextInput",
            },
            additional_button: {
              label: { raw: "Privacy notice" },
              style: "link",
              alignment: "space-between",
              action: {
                data: {
                  args: "about:preferences#privacy",
                  where: "tabshifted",
                },
                type: "OPEN_URL",
              },
            },
            dismiss_button: {
              action: {
                dismiss: true,
              },
              background: true,
              size: "small",
              marginInline: "0 20px",
              marginBlock: "20px 0",
            },
          },
        },
      ],
    },
  },
  {
    id: "TASKBAR_TAB_TEST_CALLOUT",
    template: "feature_callout",
    groups: ["cfr"],
    content: {
      id: "TASKBAR_TAB_TEST_CALLOUT",
      template: "multistage",
      backdrop: "transparent",
      transitions: false,
      screens: [
        {
          id: "TASKBAR_TAB_TEST_CALLOUT",
          anchors: [
            {
              selector: "#taskbar-tabs-button",
              panel_position: {
                anchor_attachment: "bottomcenter",
                callout_attachment: "topright",
              },
            },
          ],
          content: {
            position: "callout",
            padding: 16,
            width: "330px",
            title_logo: {
              imageURL:
                "chrome://browser/content/asrouter/assets/smiling-fox-icon.svg",
              width: "24px",
              height: "24px",
              marginInline: "0 16px",
              alignment: "top",
            },
            title: {
              raw: "Taskbar tabs action test",
            },
            primary_button: {
              label: {
                raw: "Create taskbar tab",
              },
              action: {
                type: "CREATE_TASKBAR_TAB",
              },
            },
            dismiss_button: {
              action: {
                dismiss: true,
              },
              background: true,
              size: "small",
              marginInline: "0 20px",
              marginBlock: "20px 0",
            },
          },
        },
      ],
    },
    targeting: "visitsCount >= 1",
    trigger: {
      id: "openURL",
      params: ["wikipedia.org", "www.wikipedia.org"],
    },
    frequency: {
      lifetime: 1,
    },
    skip_in_tests: "it's not tested in automation",
  },
  {
    id: "FREQUENCY_CAP_CLEANUP_TEST",
    profileScope: "single",
    template: "feature_callout",
    groups: [],
    content: {
      id: "FREQUENCY_CAP_CLEANUP_TEST",
      padding: "16",
      template: "multistage",
      backdrop: "transparent",
      transitions: false,
      disableHistoryUpdates: true,
      screens: [
        {
          id: "FREQUENCY_CAP_CLEANUP_TEST",
          anchors: [
            {
              selector: "#PanelUI-menu-button",
              panel_position: {
                anchor_attachment: "bottomcenter",
                callout_attachment: "topright",
              },
            },
          ],
          content: {
            position: "callout",
            width: "400px",
            padding: 16,
            title: {
              raw: "Frequency Cap Test",
            },
            subtitle: {
              raw: "This callout has a very short frequency cap.",
            },
            additional_button: {
              action: {
                dismiss: true,
              },
              label: {
                string_id: "dismiss-button-label",
                fontWeight: "590",
                fontSize: "11px",
              },
              style: "secondary",
            },
          },
        },
      ],
    },
    frequency: {
      custom: [
        {
          cap: 1,
          period: 120000,
        },
      ],
    },
    trigger: {
      id: "defaultBrowserCheck",
    },
    targeting:
      "(region in ['CA', 'US']) && previousSessionEnd && !willShowDefaultPrompt && !activeNotifications && userPrefs.cfrFeatures",
    skip_in_tests: "it's not tested in automation",
  },
  {
    id: "CLOSE_TAB_GROUP_TEST_CALLOUT",
    template: "feature_callout",
    groups: ["cfr"],
    content: {
      id: "CLOSE_TAB_GROUP_TEST_CALLOUT",
      template: "multistage",
      backdrop: "transparent",
      transitions: false,
      screens: [
        {
          id: "CLOSE_TAB_GROUP_TEST_CALLOUT",
          anchors: [
            {
              selector: "#alltabs-button",
              panel_position: {
                anchor_attachment: "bottomcenter",
                callout_attachment: "topright",
              },
            },
          ],
          content: {
            position: "callout",
            padding: 16,
            width: "330px",
            title_logo: {
              imageURL:
                "chrome://browser/content/asrouter/assets/smiling-fox-icon.svg",
              width: "24px",
              height: "24px",
              marginInline: "0 16px",
              alignment: "top",
            },
            title: {
              raw: "If you close a tab group, you can reopen it here anytime.",
            },
            primary_button: {
              label: {
                raw: "Got it",
              },
              action: {
                dismiss: true,
              },
            },
          },
        },
      ],
    },
    targeting: "tabGroupsClosedCount == 1",
    trigger: {
      id: "tabGroupClosed",
    },
    frequency: {
      lifetime: 1,
    },
  },
  {
    id: "CONTENT_TILES_TEST",
    targeting: 'providerCohorts.panel_local_testing == "SHOW_TEST"',
    template: "spotlight",
    content: {
      template: "multistage",
      screens: [
        {
          id: "SCREEN_1",
          content: {
            screen_style: {
              display: "block",
              padding: "20px 0 0 0",
              width: "560px",
              overflow: "auto",
            },
            logo: {
              height: "40px",
              width: "40",
            },
            title: {
              raw: "Content tiles test",
            },
            subtitle: {
              raw: "Review the content below before continuing.",
              fontSize: "15px",
            },
            tiles_header: { title: "Click to toggle content tiles." },
            tiles: [
              {
                type: "embedded_browser",
                header: {
                  title: "Test title 1",
                  subtitle: "Read more",
                },
                data: {
                  style: {
                    width: "100%",
                    height: "200px",
                  },
                  url: "https://example.com",
                },
              },
              {
                type: "embedded_browser",
                header: {
                  title: "Test Title 2",
                },
                data: {
                  style: {
                    width: "100%",
                    height: "200px",
                  },
                  url: "https://example.com",
                },
              },
              {
                type: "multiselect",
                style: { marginBlock: "18px" },
                data: [
                  {
                    id: "checkbox-test-1",
                    type: "checkbox",
                    defaultValue: true,
                    label: {
                      raw: "Test option 1",
                    },
                    description: {
                      raw: "This is description text explaining text option 1. This pins to taskbar.",
                    },
                    action: {
                      type: "MULTI_ACTION",
                      data: {
                        orderedExecution: true,
                        actions: [
                          {
                            type: "SET_PREF",
                            data: {
                              pref: {
                                name: "test-pref-1",
                                value: true,
                              },
                            },
                          },
                          {
                            type: "PIN_FIREFOX_TO_TASKBAR",
                          },
                        ],
                      },
                    },
                  },
                  {
                    id: "checkbox-test-2",
                    type: "checkbox",
                    defaultValue: false,
                    label: {
                      raw: "Test option 2",
                    },
                    description: {
                      raw: "This is description text explaining text option 2. This sets as default.",
                    },
                    action: {
                      type: "MULTI_ACTION",
                      data: {
                        orderedExecution: true,
                        actions: [
                          {
                            type: "SET_PREF",
                            data: {
                              pref: {
                                name: "test-pref-2",
                                value: true,
                              },
                            },
                          },
                          {
                            type: "SET_DEFAULT_BROWSER",
                          },
                        ],
                      },
                    },
                  },
                ],
              },
            ],
            action_buttons_above_content: true,
            primary_button: {
              label: {
                raw: "Continue",
                marginBlock: "30px 0",
              },
              action: {
                type: "MULTI_ACTION",
                collectSelect: true,
                data: {
                  orderedExecution: true,
                  actions: [
                    {
                      type: "SET_PREF",
                      data: {
                        pref: {
                          name: "test-pref-3",
                          value: true,
                        },
                      },
                    },
                  ],
                },
                dismiss: true,
              },
            },
          },
        },
      ],
    },
    provider: "panel_local_testing",
  },
  {
    id: "TAB_GROUP_TEST_CALLOUT_HORIZONTAL",
    template: "feature_callout",
    groups: ["cfr"],
    content: {
      id: "TAB_GROUP_TEST_CALLOUT_HORIZONTAL",
      template: "multistage",
      backdrop: "transparent",
      transitions: false,
      screens: [
        {
          id: "TAB_GROUP_TEST_CALLOUT_HORIZONTAL",
          anchors: [
            {
              selector: ".tab-content[selected]",
              panel_position: {
                anchor_attachment: "bottomcenter",
                callout_attachment: "topright",
              },
            },
          ],
          content: {
            position: "callout",
            width: "333px",
            padding: 16,
            logo: {
              imageURL:
                "chrome://browser/content/asrouter/assets/tabgroups/hort-animated-light.svg",
              darkModeImageURL:
                "chrome://browser/content/asrouter/assets/tabgroups/hort-animated-dark.svg",
              reducedMotionImageURL:
                "chrome://browser/content/asrouter/assets/tabgroups/hort-static-light.svg",
              darkModeReducedMotionImageURL:
                "chrome://browser/content/asrouter/assets/tabgroups/hort-static-dark.svg",
              height: "172px",
              width: "300px",
            },
            title: {
              raw: "Try tab groups for less clutter, more focus",
            },
            subtitle: {
              raw: "Organize your tabs by dragging one tab on top of another to create your first tab group.",
            },
            primary_button: {
              label: {
                raw: "Got it",
              },
              action: {
                dismiss: true,
              },
            },
            dismiss_button: {
              action: {
                dismiss: true,
              },
              size: "small",
              marginInline: "0 20px",
              marginBlock: "20px 0",
            },
          },
        },
      ],
    },
    targeting: "tabsClosedCount >= 2 && currentTabsOpen >= 4",
    trigger: {
      id: "nthTabClosed",
    },
    frequency: {
      lifetime: 1,
    },
  },
  {
    id: "TAB_GROUP_TEST_CALLOUT_VERTICAL",
    template: "feature_callout",
    groups: ["cfr"],
    content: {
      id: "TAB_GROUP_TEST_CALLOUT_VERTICAL",
      template: "multistage",
      backdrop: "transparent",
      transitions: false,
      screens: [
        {
          id: "TAB_GROUP_TEST_CALLOUT_VERTICAL",
          anchors: [
            {
              selector: ".tab-content[selected]",
              panel_position: {
                anchor_attachment: "rightcenter",
                callout_attachment: "topleft",
              },
            },
          ],
          content: {
            position: "callout",
            width: "333px",
            padding: 16,
            logo: {
              imageURL:
                "chrome://browser/content/asrouter/assets/tabgroups/vert-animated-light.svg",
              darkModeImageURL:
                "chrome://browser/content/asrouter/assets/tabgroups/vert-animated-dark.svg",
              reducedMotionImageURL:
                "chrome://browser/content/asrouter/assets/tabgroups/vert-static-light.svg",
              darkModeReducedMotionImageURL:
                "chrome://browser/content/asrouter/assets/tabgroups/vert-static-dark.svg",
              height: "172px",
              width: "300px",
            },
            title: {
              raw: "Try tab groups for less clutter, more focus",
            },
            subtitle: {
              raw: "Organize your tabs by dragging one tab on top of another to create your first tab group.",
            },
            primary_button: {
              label: {
                raw: "Got it",
              },
              action: {
                dismiss: true,
              },
            },
            dismiss_button: {
              action: {
                dismiss: true,
              },
              size: "small",
              marginInline: "0 20px",
              marginBlock: "20px 0",
            },
          },
        },
      ],
    },
    targeting: "tabsClosedCount >= 2 && currentTabsOpen >= 4",
    trigger: {
      id: "nthTabClosed",
    },
    frequency: {
      lifetime: 1,
    },
  },
  {
    id: "SET_DEFAULT_SPOTLIGHT_TEST",
    template: "spotlight",
    content: {
      template: "multistage",
      id: "SET_DEFAULT_SPOTLIGHT",
      screens: [
        {
          id: "PROMPT_CLONE",
          content: {
            width: "377px",
            tiles: {
              type: "multiselect",
              style: {
                flexDirection: "column",
                alignItems: "flex-start",
              },
              data: [
                {
                  id: "checkbox-dont-show-again",
                  type: "checkbox",
                  defaultValue: false,
                  style: {
                    alignItems: "center",
                  },
                  label: {
                    raw: "Don't show this message again",
                    fontSize: "13px",
                  },
                  icon: {
                    style: {
                      width: "16px",
                      height: "16px",
                      marginInline: "0 8px",
                    },
                  },
                  action: {
                    type: "SET_PREF",
                    data: {
                      pref: {
                        name: "browser.shell.checkDefaultBrowser",
                        value: false,
                      },
                    },
                  },
                },
              ],
            },
            isSystemPromptStyleSpotlight: true,
            title_logo: {
              imageURL: "chrome://branding/content/about-logo.svg",
              height: "16px",
              width: "16px",
            },
            title: {
              fontSize: "13px",
              raw: "Make Nightly your default browser?",
            },
            subtitle: {
              fontSize: "13px",
              raw: "Keep Nightly at your fingertips — make it your default browser and keep it in your Dock.",
            },
            additional_button: {
              label: {
                raw: "Not now",
              },
              style: "secondary",
              action: {
                type: "MULTI_ACTION",
                collectSelect: true,
                data: {
                  actions: [],
                },
                dismiss: true,
              },
            },
            primary_button: {
              label: {
                raw: "Set as primary browser",
              },
              action: {
                type: "MULTI_ACTION",
                collectSelect: true,
                data: {
                  actions: [
                    {
                      type: "PIN_AND_DEFAULT",
                    },
                  ],
                },
                dismiss: true,
              },
            },
          },
        },
      ],
    },
  },
  {
    id: "NEW_PROFILE_SPOTLIGHT",
    groups: [],
    targeting: "canCreateSelectableProfiles && !hasSelectableProfiles",
    trigger: {
      id: "defaultBrowserCheck",
    },
    template: "spotlight",
    content: {
      template: "multistage",
      modal: "tab",
      screens: [
        {
          id: "SCREEN_1",
          content: {
            logo: {
              imageURL:
                "chrome://browser/content/asrouter/assets/noemafox-profile-illustration.svg",
            },
            title: {
              raw: "Meet NoemaFox profiles",
              paddingBlock: "8px",
            },
            subtitle: {
              raw: "Easily switch between browsing for work and fun. Profiles keep your browsing info, including search history and passwords, totally separate so you can stay organized.",
            },
            dismiss_button: {
              action: {
                dismiss: true,
              },
            },
            primary_button: {
              label: "Create a profile",
              action: {
                navigate: true,
                type: "CREATE_NEW_SELECTABLE_PROFILE",
              },
            },
            secondary_button: {
              label: "Not now",
              action: {
                dismiss: true,
              },
            },
          },
        },
      ],
    },
  },
  {
    id: "PERSONALIZED_CFR_MESSAGE",
    template: "cfr_doorhanger",
    groups: ["cfr"],
    content: {
      layout: "icon_and_message",
      category: "cfrFeatures",
      bucket_id: "PERSONALIZED_CFR_MESSAGE",
      notification_text: "Personalized CFR Recommendation",
      heading_text: { string_id: "cfr-doorhanger-feature-heading" },
      info_icon: {
        label: {
          string_id: "cfr-doorhanger-extension-sumo-link",
        },
        sumo_path: "https://example.com",
      },
      text: { string_id: "cfr-doorhanger-doh-body" },
      icon: "chrome://branding/content/icon64.png",
      icon_class: "cfr-doorhanger-large-icon",
      persistent_doorhanger: true,
      buttons: {
        primary: {
          label: { string_id: "cfr-doorhanger-milestone-ok-button" },
          action: {
            type: "OPEN_URL",
            data: {
              args: "https://example.com/",
              where: "tabshifted",
            },
          },
        },
        secondary: [
          {
            label: { string_id: "cfr-doorhanger-extension-cancel-button" },
            action: { type: "CANCEL" },
          },
          {
            label: {
              string_id: "cfr-doorhanger-extension-never-show-recommendation",
            },
          },
          {
            label: {
              string_id: "cfr-doorhanger-extension-manage-settings-button",
            },
            action: {
              type: "OPEN_PREFERENCES_PAGE",
              data: { category: "general-cfrfeatures" },
            },
          },
        ],
      },
    },
    targeting: "scores.PERSONALIZED_CFR_MESSAGE.score > scoreThreshold",
    trigger: {
      id: "openURL",
      patterns: ["*://*/*.pdf"],
    },
  },
  {
    id: "TEST_BMB_BUTTON",
    groups: [],
    template: "bookmarks_bar_button",
    content: {
      label: {
        raw: "Getting Started",
        tooltiptext: "Getting started with NoemaFox",
      },
      logo: {
        imageURL: "chrome://branding/content/about-logo.svg",
      },
      action: {
        type: "MULTI_ACTION",
        navigate: true,
        data: {
          actions: [
            {
              type: "SET_PREF",
              data: {
                pref: {
                  name: "testpref.test.test",
                  value: true,
                },
              },
            },
            {
              type: "OPEN_URL",
              data: {
                args: "https://www.mozilla.org",
                where: "tab",
              },
            },
          ],
        },
      },
    },
    frequency: { lifetime: 100 },
    trigger: { id: "defaultBrowserCheck" },
    targeting: "true",
  },
  {
    id: "MULTISTAGE_SPOTLIGHT_MESSAGE",
    groups: ["panel-test-provider"],
    template: "spotlight",
    content: {
      id: "MULTISTAGE_SPOTLIGHT_MESSAGE",
      template: "multistage",
      backdrop: "transparent",
      transitions: true,
      screens: [
        {
          id: "AW_PIN_FIREFOX",
          content: {
            has_noodles: true,
            title: {
              string_id: "onboarding-easy-setup-security-and-privacy-title",
            },
            logo: {
              imageURL: "chrome://browser/content/callout-tab-pickup.svg",
              darkModeImageURL:
                "chrome://browser/content/callout-tab-pickup-dark.svg",
              reducedMotionImageURL:
                "chrome://browser/content/callout-tab-pickup.svg",
              darkModeReducedMotionImageURL:
                "chrome://browser/content/callout-tab-pickup-dark.svg",
              alt: "sample alt text",
            },
            hero_text: {
              string_id: "fx100-thank-you-hero-text",
            },
            primary_button: {
              label: {
                string_id: isMSIX
                  ? "mr2022-onboarding-pin-primary-button-label-msix"
                  : "mr2022-onboarding-pin-primary-button-label",
              },
              action: {
                type: "MULTI_ACTION",
                navigate: true,
                data: {
                  actions: [
                    {
                      type: "PIN_FIREFOX_TO_TASKBAR",
                    },
                    {
                      type: "PIN_FIREFOX_TO_START_MENU",
                    },
                  ],
                },
              },
            },
            secondary_button: {
              label: {
                string_id: "onboarding-not-now-button-label",
              },
              action: {
                navigate: true,
              },
            },
            dismiss_button: {
              action: {
                dismiss: true,
              },
            },
          },
        },
        {
          id: "AW_SET_DEFAULT",
          content: {
            has_noodles: true,
            logo: {
              imageURL: "chrome://branding/content/about-logo.svg",
              height: "100px",
            },
            title: {
              fontSize: "36px",
              fontWeight: 276,
              string_id: "mr2022-onboarding-set-default-title",
            },
            subtitle: {
              string_id: "mr2022-onboarding-set-default-subtitle",
            },
            primary_button: {
              label: {
                string_id: "mr2022-onboarding-set-default-primary-button-label",
              },
              action: {
                navigate: true,
                type: "SET_DEFAULT_BROWSER",
              },
            },
            secondary_button: {
              label: {
                string_id: "onboarding-not-now-button-label",
              },
              action: {
                navigate: true,
              },
            },
          },
        },
        {
          id: "BACKGROUND_IMAGE",
          content: {
            background: "#000",
            text_color: "light",
            progress_bar: true,
            logo: {
              imageURL:
                "chrome://activity-stream/content/data/content/assets/fox-doodle-waving-static.png",
            },
            title: "A dialog with a background",
            subtitle:
              "The text color is configurable and a progress bar style step indicator is used",
            primary_button: {
              label: "Continue",
              action: {
                navigate: true,
              },
            },
            secondary_button: {
              label: {
                string_id: "onboarding-not-now-button-label",
              },
              action: {
                navigate: true,
              },
            },
          },
        },
        {
          id: "BACKGROUND_COLOR",
          content: {
            background: "white",
            progress_bar: true,
            logo: {
              height: "200px",
              imageURL:
                "chrome://activity-stream/content/data/content/assets/fox-doodle-tail.png",
            },
            title: {
              fontSize: "36px",
              fontWeight: 276,
              raw: "Peace of mind.",
            },
            title_style: "fancy shine",
            text_color: "dark",
            subtitle: "Using progress bar style step indicator",
            primary_button: {
              label: "Continue",
              action: {
                navigate: true,
              },
            },
            secondary_button: {
              label: {
                string_id: "onboarding-not-now-button-label",
              },
              action: {
                navigate: true,
              },
            },
          },
        },
      ],
    },
    frequency: { lifetime: 3 },
    trigger: { id: "defaultBrowserCheck" },
  },
  {
    id: "TEST_TOAST_NOTIFICATION1",
    weight: 100,
    template: "toast_notification",
    content: {
      title: {
        string_id: "cfr-doorhanger-feature-heading",
      },
      body: "Body",
      image_url:
        "chrome://browser/content/asrouter/assets/noemafox-profile-illustration.svg",
      launch_url: "https://mozilla.org",
      requireInteraction: true,
      actions: [
        {
          action: "dismiss",
          title: "Dismiss",
          windowsSystemActivationType: true,
        },
        {
          action: "snooze",
          title: "Snooze",
          windowsSystemActivationType: true,
        },
        { action: "callback", title: "Callback" },
      ],
      tag: "test_toast_notification",
    },
    groups: ["panel-test-provider"],
    targeting: "!hasActiveEnterprisePolicies",
    trigger: { id: "backgroundTaskMessage" },
    frequency: { lifetime: 3 },
  },
  {
    id: "TEST_TOAST_NOTIFICATION2",
    weight: 100,
    template: "toast_notification",
    content: {
      title: "Launch action on toast click and on action button click",
      body: "Body",
      image_url:
        "chrome://browser/content/asrouter/assets/noemafox-profile-illustration.svg",
      launch_action: {
        type: "OPEN_URL",
        data: { args: "https://mozilla.org", where: "window" },
      },
      requireInteraction: true,
      actions: [
        {
          action: "dismiss",
          title: "Dismiss",
          windowsSystemActivationType: true,
        },
        {
          action: "snooze",
          title: "Snooze",
          windowsSystemActivationType: true,
        },
        {
          action: "private",
          title: "Private Window",
          launch_action: { type: "OPEN_PRIVATE_BROWSER_WINDOW" },
        },
      ],
      tag: "test_toast_notification",
    },
    groups: ["panel-test-provider"],
    targeting: "!hasActiveEnterprisePolicies",
    trigger: { id: "backgroundTaskMessage" },
    frequency: { lifetime: 3 },
  },
  {
    id: "TEST_TOAST_NOTIFICATION_GIF",
    weight: 100,
    template: "toast_notification",
    content: {
      title: {
        string_id: "cfr-doorhanger-feature-heading",
      },
      body: "Body",
      image_url:
        "chrome://activity-stream/content/data/content/assets/fox-doodle-waving.gif",
      launch_url: "https://mozilla.org",
      requireInteraction: true,
      actions: [
        {
          action: "dismiss",
          title: "Dismiss",
          windowsSystemActivationType: true,
        },
        {
          action: "snooze",
          title: "Snooze",
          windowsSystemActivationType: true,
        },
        { action: "callback", title: "Callback" },
      ],
      tag: "test_toast_notification",
    },
    groups: ["panel-test-provider"],
    targeting: "!hasActiveEnterprisePolicies",
    trigger: { id: "backgroundTaskMessage" },
    frequency: { lifetime: 3 },
  },
  {
    id: "TEST_TOAST_NOTIFICATION_DYNAMIC_IMAGE",
    weight: 100,
    template: "toast_notification",
    content: {
      title: "Dynamic image toast",
      body: "This notification shows different images based on dark mode and reduced motion settings.",
      image_url:
        "chrome://browser/content/asrouter/assets/tabgroups/hort-animated-light.svg",
      dark_mode_image_url:
        "chrome://browser/content/asrouter/assets/tabgroups/hort-animated-dark.svg",
      reduced_motion_image_url:
        "chrome://browser/content/asrouter/assets/tabgroups/hort-static-light.svg",
      dark_mode_reduced_motion_image_url:
        "chrome://browser/content/asrouter/assets/tabgroups/hort-static-dark.svg",
      tag: "test_toast_notification_dynamic_image",
    },
    groups: ["panel-test-provider"],
    targeting: "!hasActiveEnterprisePolicies",
    trigger: { id: "backgroundTaskMessage" },
    frequency: { lifetime: 3 },
  },
  {
    id: "MR2022_BACKGROUND_UPDATE_TOAST_NOTIFICATION",
    weight: 100,
    template: "toast_notification",
    content: {
      title: {
        string_id: "mr2022-background-update-toast-title",
      },
      body: {
        string_id: "mr2022-background-update-toast-text",
      },
      image_url:
        "chrome://browser/content/asrouter/assets/noemafox-profile-illustration.svg",
      requireInteraction: true,
      actions: [
        {
          action: "open",
          title: {
            string_id: "mr2022-background-update-toast-primary-button-label",
          },
        },
        {
          action: "snooze",
          windowsSystemActivationType: true,
          title: {
            string_id: "mr2022-background-update-toast-secondary-button-label",
          },
        },
      ],
      tag: "mr2022_background_update",
    },
    groups: ["panel-test-provider"],
    targeting: "!hasActiveEnterprisePolicies",
    trigger: { id: "backgroundTaskMessage" },
    frequency: { lifetime: 3 },
  },
  {
    id: "IMPORT_SETTINGS_EMBEDDED",
    groups: ["panel-test-provider"],
    template: "spotlight",
    content: {
      template: "multistage",
      backdrop: "transparent",
      screens: [
        {
          id: "IMPORT_SETTINGS_EMBEDDED",
          content: {
            logo: {},
            tiles: { type: "migration-wizard" },
            progress_bar: true,
            migrate_start: {
              action: {},
            },
            migrate_close: {
              action: {
                navigate: true,
              },
            },
            secondary_button: {
              label: {
                string_id: "mr2022-onboarding-secondary-skip-button-label",
              },
              action: {
                navigate: true,
              },
              has_arrow_icon: true,
            },
          },
        },
      ],
    },
  },
  {
    id: "TEST_FEATURE_TOUR",
    template: "feature_callout",
    groups: [],
    content: {
      id: "TEST_FEATURE_TOUR",
      template: "multistage",
      backdrop: "transparent",
      transitions: false,
      disableHistoryUpdates: true,
      screens: [
        {
          id: "FEATURE_CALLOUT_1",
          anchors: [
            {
              selector: "#PanelUI-menu-button",
              panel_position: {
                anchor_attachment: "bottomcenter",
                callout_attachment: "topright",
              },
            },
            {
              selector: "#PanelUI-menu-button",
              panel_position: {
                anchor_attachment: "leftcenter",
                callout_attachment: "rightcenter",
              },
            },
          ],
          content: {
            position: "callout",
            title: { raw: "Panel Feature Callout" },
            subtitle: { raw: "Hello!" },
            secondary_button: {
              label: { raw: "Advance" },
              action: { advance_screens: { direction: 1 } },
            },
            submenu_button: {
              submenu: [
                {
                  type: "action",
                  label: { raw: "Item 1" },
                  action: { advance_screens: { direction: 1 } },
                  id: "item1",
                },
                {
                  type: "action",
                  label: { raw: "Item 2" },
                  action: { advance_screens: { direction: 1 } },
                  id: "item2",
                },
                {
                  type: "menu",
                  label: { raw: "Menu 1" },
                  submenu: [
                    {
                      type: "action",
                      label: { raw: "Item 3" },
                      action: {
                        advance_screens: { direction: 1 },
                      },
                      id: "item3",
                    },
                    {
                      type: "action",
                      label: { raw: "Item 4" },
                      action: {
                        advance_screens: { direction: 1 },
                      },
                      id: "item4",
                    },
                  ],
                  id: "menu1",
                },
              ],
              attached_to: "secondary_button",
            },
            dismiss_button: { action: { dismiss: true } },
          },
        },
        {
          id: "FEATURE_CALLOUT_2",
          anchors: [
            {
              selector: "#PanelUI-menu-button",
              panel_position: {
                anchor_attachment: "bottomcenter",
                callout_attachment: "topright",
              },
            },
          ],
          content: {
            position: "callout",
            title: { raw: "Panel Feature Callout 2" },
            subtitle: { raw: "Hellossss!" },
            secondary_button: {
              label: { raw: "Advance" },
              action: { advance_screens: { direction: 1 } },
            },
            primary_button: {
              label: { raw: "Go back" },
              style: "secondary",
              action: { advance_screens: { direction: -1 } },
            },
            submenu_button: {
              submenu: [
                {
                  type: "action",
                  label: { raw: "Item 1" },
                  action: { advance_screens: { direction: 1 } },
                  id: "item1",
                },
                {
                  type: "action",
                  label: { raw: "Item 2" },
                  action: { advance_screens: { direction: 1 } },
                  id: "item2",
                },
                {
                  type: "menu",
                  label: { raw: "Menu 1" },
                  submenu: [
                    {
                      type: "action",
                      label: { raw: "Item 3" },
                      action: {
                        advance_screens: { direction: 1 },
                      },
                      id: "item3",
                    },
                    {
                      type: "action",
                      label: { raw: "Item 4" },
                      action: {
                        advance_screens: { direction: 1 },
                      },
                      id: "item4",
                    },
                  ],
                  id: "menu1",
                },
              ],
              attached_to: "secondary_button",
            },
            dismiss_button: { action: { dismiss: true } },
          },
        },
        {
          id: "FEATURE_CALLOUT_3",
          anchors: [
            {
              selector: "#stop-reload-button",
              panel_position: {
                anchor_attachment: "bottomcenter",
                callout_attachment: "topleft",
              },
            },
          ],
          content: {
            position: "callout",
            title: { raw: "Panel Feature Callout" },
            subtitle: { raw: "Screen 2!" },
            secondary_button: {
              label: { raw: "Finish" },
              style: "primary",
              action: {
                type: "MULTI_ACTION",
                collectSelect: true,
                dismiss: true,
                data: { actions: [] },
              },
              disabled: "hasActiveMultiSelect",
            },
            primary_button: {
              label: { raw: "Go back" },
              style: "secondary",
              action: { advance_screens: { direction: -1 } },
            },
            tiles: {
              type: "multiselect",
              style: {
                flexDirection: "column",
                alignItems: "flex-start",
              },
              data: [
                {
                  id: "radio-choice-1",
                  type: "radio",
                  group: "radios",
                  icon: {
                    style: {
                      width: "14px",
                      height: "14px",
                      marginInline: "0 0.5em",
                    },
                  },
                  label: { raw: "Choice 1" },
                },
                {
                  id: "radio-choice-2",
                  type: "radio",
                  group: "radios",
                  icon: {
                    style: {
                      width: "14px",
                      height: "14px",
                      marginInline: "0 0.5em",
                    },
                  },
                  label: { raw: "Choice 2" },
                },
                {
                  id: "radio-choice-3",
                  type: "radio",
                  group: "radios",
                  icon: {
                    style: {
                      width: "14px",
                      height: "14px",
                      marginInline: "0 0.5em",
                    },
                  },
                  label: { raw: "Choice 3" },
                },
                {
                  id: "radio-choice-4",
                  type: "radio",
                  group: "radios",
                  icon: {
                    style: {
                      width: "14px",
                      height: "14px",
                      marginInline: "0 0.5em",
                    },
                  },
                  label: { raw: "Choice 4" },
                },
                {
                  id: "radio-choice-5",
                  type: "radio",
                  group: "radios",
                  icon: {
                    style: {
                      width: "14px",
                      height: "14px",
                      marginInline: "0 0.5em",
                    },
                  },
                  label: { raw: "Choice 5" },
                },
                {
                  id: "radio-choice-6",
                  type: "radio",
                  group: "radios",
                  icon: {
                    style: {
                      width: "14px",
                      height: "14px",
                      marginInline: "0 0.5em",
                    },
                  },
                  label: { raw: "Choice 6" },
                },
              ],
            },
            dismiss_button: {
              action: { dismiss: true },
            },
          },
        },
      ],
    },
  },
  {
    weight: 100,
    id: "TEST_MULTI_TILES_SURVEY",
    template: "feature_callout",
    groups: [],
    content: {
      id: "TEST_MULTI_TILES_SURVEY",
      template: "multistage",
      backdrop: "transparent",
      transitions: false,
      disableHistoryUpdates: true,
      screens: [
        {
          id: "SCREEN_1",
          force_hide_steps_indicator: true,
          anchors: [
            {
              selector: "hbox#browser",
              hide_arrow: true,
              absolute_position: {
                bottom: "20px",
                right: "20px",
              },
            },
          ],
          content: {
            position: "callout",
            title: {
              raw: "Test title",
            },
            width: "297px",
            title_logo: {
              imageURL:
                "chrome://browser/content/asrouter/assets/smiling-fox-icon.svg",
            },
            subtitle: {
              raw: "Answer two questions!",
            },
            primary_button: {
              label: "Submit",
              action: {
                dismiss: true,
              },
            },
            dismiss_button: {
              action: {
                dismiss: true,
              },
            },
            tiles_container: {
              style: {
                marginBlock: "6px",
              },
            },
            tiles: [
              {
                type: "multiselect",
                title: {
                  raw: "Question 1",
                },
                data: [
                  {
                    id: "checkbox-1",
                    defaultValue: false,
                    label: {
                      raw: "Checkbox 1",
                    },
                  },
                  {
                    id: "checkbox-2",
                    defaultValue: false,
                    label: {
                      raw: "Checkbox 2",
                    },
                  },
                  {
                    id: "checkbox-3",
                    defaultValue: false,
                    label: {
                      raw: "Checkbox 3",
                    },
                  },
                  {
                    id: "checkbox-4",
                    defaultValue: false,
                    label: {
                      raw: "Checkbox 4",
                    },
                  },
                ],
              },
              {
                type: "multiselect",
                title: {
                  raw: "Question 2",
                },
                data: [
                  {
                    id: "checkbox-1",
                    defaultValue: false,
                    label: {
                      raw: "Checkbox 1",
                    },
                  },
                  {
                    id: "checkbox-2",
                    defaultValue: false,
                    label: {
                      raw: "Checkbox 2",
                    },
                  },
                ],
              },
            ],
          },
        },
      ],
    },
  },
  {
    id: "EXPERIMENT_L10N_TEST",
    template: "feature_callout",
    description:
      "Test ASRouter support for flattening experiment-translated messages into plain English text. See bug 1899439.",
    content: {
      id: "EXPERIMENT_L10N_TEST",
      template: "multistage",
      backdrop: "transparent",
      transitions: false,
      disableHistoryUpdates: true,
      metrics: "block",
      screens: [
        {
          id: "EXPERIMENT_L10N_TEST_1",
          anchors: [
            {
              selector: "#PanelUI-menu-button",
              panel_position: {
                anchor_attachment: "bottomcenter",
                callout_attachment: "topright",
              },
            },
          ],
          content: {
            position: "callout",
            layout: "survey",
            width: "min-content",
            padding: "16",
            title: {
              raw: {
                $l10n: {
                  id: "question-title",
                  text: "Feedback on this page",
                  comment:
                    "The title of a popup asking the user to give feedback by answering a short survey",
                },
              },
              marginInline: "0 42px",
              whiteSpace: "nowrap",
            },
            title_logo: {
              imageURL: "chrome://branding/content/about-logo.png",
              alignment: "top",
            },
            subtitle: {
              raw: {
                $l10n: {
                  id: "relevance-question",
                  text: "How relevant are the contents of this page to you?",
                  comment: "Survey question about relevance",
                },
              },
            },
            secondary_button: {
              label: {
                raw: {
                  $l10n: {
                    id: "advance-button-label",
                    text: "Next",
                    comment:
                      "Label for the button that submits the user's response to question 1 and advances to question 2",
                  },
                },
              },
              style: "primary",
              action: { navigate: true },
              disabled: "hasActiveMultiSelect",
            },
            dismiss_button: {
              size: "small",
              marginBlock: "12px 0",
              marginInline: "0 12px",
              action: { dismiss: true },
            },
            tiles: {
              type: "multiselect",
              style: { flexDirection: "column", alignItems: "flex-start" },
              data: [
                {
                  id: "radio-no-opinion",
                  type: "radio",
                  group: "radios",
                  defaultValue: true,
                  icon: {
                    style: {
                      width: "14px",
                      height: "14px",
                      marginInline: "0 0.5em",
                    },
                  },
                  label: {
                    raw: {
                      $l10n: {
                        id: "radio-no-opinion-label",
                        text: "No opinion",
                        comment:
                          "Answer choice indicating that the user has no opinion about how relevant the New Tab Page is",
                      },
                    },
                  },
                  action: { navigate: true },
                },
              ],
            },
          },
        },
      ],
    },
  },
  {
    id: "TEST_ACTIVATION_WINDOW_ENTER_MESSAGE",
    template: "newtab_message",
    content: {
      messageType: "ActivationWindowMessage",
      heading: "On your terms, from the start",
      message:
        "Every tab you open helps supports an independent internet—powered by people like you. Settle in and make NoemaFox your own.",
      primaryButton: {
        label: "Begin Customizing",
        action: { type: "SHOW_PERSONALIZE" },
      },
    },
    trigger: {
      id: "newtabMessageCheck",
    },
    groups: [],
  },
  {
    id: "TEST_ACTIVATION_WINDOW_EXIT_MESSAGE",
    template: "newtab_message",
    content: {
      messageType: "ActivationWindowMessage",
      heading:
        "We've updated your New Tab with more content we think you'll like",
      message:
        "To make changes, select the pencil icon in the bottom right corner.",
      primaryButton: {
        label: "Got It",
        action: { dismiss: true },
      },
    },
    trigger: {
      id: "newtabMessageCheck",
    },
    groups: [],
  },
  {
    id: "TEST_ASROUTER_NEWTAB_MESSAGE",
    template: "newtab_message",
    content: {
      messageType: "ASRouterNewTabMessage",
      // eslint-disable-next-line mozilla/no-newtab-refs-outside-newtab
      imageSrc: "chrome://newtab/content/data/content/assets/kit-in-circle.svg",
      heading: "Control which trackers can follow you",
      body: "NoemaFox blocks known trackers by default.",
      hideDismissButton: false,
      primaryButton: {
        label: "Label",
        action: {
          type: "OPEN_URL",
          data: { args: "https://www.mozilla.org/" },
        },
      },
      secondaryButton: {
        label: "Label",
        action: {
          dismiss: true,
        },
      },
      position: "ABOVE_TOPSITES",
    },
    frequency: {
      lifetime: 3,
    },
    trigger: {
      id: "newtabMessageCheck",
    },
    targeting: `!isDefaultBrowser`,
    groups: ["cfr"],
  },
  {
    id: "TEST_ASROUTER_MULTISTAGE_MESSAGE",
    template: "newtab_message",
    groups: ["cfr"],
    content: {
      messageType: "ASRouterMultistageMessage",
      id: "TEST_ASROUTER_MULTISTAGE_MESSAGE",
      transitions: false,
      backdrop: "transparent",
      screens: [
        {
          id: "SCREEN_1",
          content: {
            position: "center",
            title: { raw: "New Tab message preview" },
            subtitle: { raw: "Preview a message using local assets." },
            logo: {
              imageURL:
                "chrome://browser/content/asrouter/assets/noemafox-profile-illustration.svg",
            },
            primary_button: {
              label: { raw: "Continue" },
              action: { navigate: true },
            },
          },
        },
        {
          id: "SCREEN_2",
          content: {
            position: "center",
            title: { raw: "Preview complete" },
            primary_button: {
              label: { raw: "Close" },
              action: { dismiss: true },
            },
          },
        },
      ],
    },
    frequency: { lifetime: 3 },
    trigger: { id: "newtabMessageCheck" },
  },
  {
    id: "UNIVERSAL_INFOBAR_WITH_EMBEDDED_LINKS",
    content: {
      text: [
        "Read the release notes ",
        {
          raw: "here",
          href: "https://github.com/markaperkins/NoemaFox/releases",
        },
        ". ",
        {
          string_id: "cookie-banner-blocker-onboarding-learn-more",
          href: "about:preferences#privacy",
        },
        "!",
      ],
      type: "universal",
      dismissable: false,
      buttons: [
        {
          label: { string_id: "existing-user-tou-accept" },
          action: {
            type: "SET_PREF",
            data: {
              pref: {
                name: "universal-infobar-test-pref",
                value: true,
              },
            },
          },
          primary: true,
          accessKey: "C",
        },
      ],
    },
    trigger: {
      id: "defaultBrowserCheck",
    },
    template: "infobar",
    frequency: {
      lifetime: 100,
    },
  },
  {
    id: "TEST_PROFILE_SPOTLIGHT",
    groups: [],
    targeting: "canCreateSelectableProfiles",
    trigger: {
      id: "defaultBrowserCheck",
    },
    template: "spotlight",
    profileScope: "single",
    frequency: {
      lifetime: 1,
    },
    content: {
      template: "multistage",
      modal: "tab",
      screens: [
        {
          id: "SCREEN_1",
          content: {
            logo: {
              imageURL:
                "chrome://browser/content/asrouter/assets/noemafox-profile-illustration.svg",
            },
            title: {
              raw: "NoemaFox profiles preview",
            },
            subtitle: {
              raw: "Profiles keep you organized.",
            },
            dismiss_button: {
              action: {
                dismiss: true,
              },
            },
            secondary_button: {
              label: "Close",
              action: {
                dismiss: true,
              },
            },
          },
        },
      ],
      transitions: true,
    },
  },
  {
    id: "TEST_NEW_TAB_DIV_FEATURE_TOUR",
    groups: [],
    template: "feature_callout",
    content: {
      id: "TEST_NEW_TAB_MESSAGE_FEATURE_TOUR",
      template: "multistage",
      backdrop: "transparent",
      transitions: true,
      disableHistoryUpdates: true,
      screens: [
        {
          id: "FIRST_NEW_TAB_SCREEN",
          force_hide_steps_indicator: true,
          anchors: [
            {
              selector: "hbox#browser",
              hide_arrow: true,
              absolute_position: {
                right: "20px",
                bottom: "20px",
              },
            },
          ],
          content: {
            position: "callout",
            width: "320px",
            padding: "0 16px 16px 16px",
            title: {
              raw: "Test Message",
            },
            logo: null,
            subtitle: {
              raw: "Test Screen message",
            },
            secondary_button: {
              label: {
                raw: "Next",
              },
              style: "primary",
              action: {
                type: "MULTI_ACTION",
                advance_screens: {
                  id: "SECOND_NEW_TAB_SCREEN",
                },
                data: {
                  actions: [],
                },
              },
            },
          },
        },
        {
          id: "SECOND_NEW_TAB_SCREEN",
          force_hide_steps_indicator: true,
          anchors: [
            {
              selector: "hbox#browser",
              hide_arrow: true,
              absolute_position: {
                right: "20px",
                bottom: "20px",
              },
            },
          ],
          content: {
            position: "callout",
            width: "320px",
            padding: "0 16px 16px 16px",
            title: {
              raw: "Test Message ",
            },
            logo: null,
            subtitle: {
              raw: "Test Screen 2 message.",
            },
            secondary_button: {
              label: {
                raw: "Done",
              },
              style: "primary",
              action: {
                dismiss: true,
              },
            },
          },
        },
      ],
    },
    frequency: {
      lifetime: 1,
    },
    targeting: "!activeNotifications",
    trigger: {
      id: "newtabFeatureCalloutCheck",
    },
  },
  {
    weight: 100,
    id: "TEST_ADDRESS_BAR_MESSAGING_OPEN_NEW_TAB_TRY_NEW_WAY_GOOGLE",
    groups: ["cfr"],
    content: {
      id: "TEST_ADDRESS_BAR_MESSAGING_OPEN_NEW_TAB_TRY_NEW_WAY_GOOGLE",
      screens: [
        {
          id: "TRY_NEW_WAY_SCREEN_GOOGLE",
          anchors: [
            {
              selector: ".urlbar-input-container",
              arrow_width: "26.9",
              no_open_on_anchor: true,
              panel_position: {
                offset_x: 60,
                anchor_attachment: "bottomleft",
                callout_attachment: "topleft",
              },
            },
          ],
          content: {
            title: {
              raw: {
                $l10n: {
                  id: "messaging-new-tab-title-try-new-way",
                  text: "Try a new way to search",
                  comment:
                    "Title for a callout that introduces a new search experience in the address bar",
                },
              },
              paddingInline: "0 40px",
              fontSize: "0.85em",
            },
            width: "300px",
            padding: 16,
            position: "callout",
            subtitle: {
              raw: {
                $l10n: {
                  id: "messaging-new-tab-subtitle-try-new-way-google",
                  text: "Type what you’re looking for in the address bar to get results from your history and from Google.com.",
                  comment:
                    "Subtitle for a callout that introduces a new search experience in the address bar (Google)",
                },
              },
              textAlign: "start",
              fontSize: "0.8em",
              marginBlock: "-4px 0",
            },
            primary_button: {
              label: {
                raw: {
                  $l10n: {
                    id: "messaging-try-it-label",
                    text: "Try it",
                    comment:
                      "Label for the button that dismisses a callout that introduces search suggestions in the address bar",
                  },
                },
                paddingBlock: "4px",
                paddingInline: "16px",
              },
              action: {
                type: "FOCUS_URLBAR",
                dismiss: true,
              },
            },
            secondary_button: {
              label: {
                raw: {
                  $l10n: {
                    id: "messaging-no-thanks-label",
                    text: "No thanks",
                    comment:
                      "Label for the button that dismisses a callout that introduces search suggestions in the address bar",
                  },
                },
              },
              action: {
                dismiss: true,
              },
            },
          },
        },
      ],
    },
    trigger: {
      id: "defaultBrowserCheck",
    },
    template: "feature_callout",
    frequency: {
      custom: [
        {
          cap: 1,
          period: 86400000 * 7,
        },
      ],
      lifetime: 3,
    },
    targeting:
      "source == 'newtab' && !isMajorUpgrade && !activeNotifications && userPrefs.cfrFeatures && previousSessionEnd && !hasActiveEnterprisePolicies",
  },
  {
    weight: 100,
    id: "TEST_ADDRESS_BAR_MESSAGING_OPEN_NEW_TAB_TIP_SAVE_STEP_GOOGLE",
    groups: ["cfr"],
    content: {
      id: "TEST_ADDRESS_BAR_MESSAGING_OPEN_NEW_TAB_TIP_SAVE_STEP_GOOGLE",
      screens: [
        {
          id: "TIP_SAVE_STEP_SCREEN_GOOGLE",
          anchors: [
            {
              selector: ".urlbar-input-container",
              arrow_width: "26.9",
              no_open_on_anchor: true,
              panel_position: {
                offset_x: 60,
                anchor_attachment: "bottomleft",
                callout_attachment: "topleft",
              },
            },
          ],
          content: {
            title: {
              raw: {
                $l10n: {
                  id: "messaging-new-tab-title-tip-save-step",
                  text: "Search here to save a step",
                  comment:
                    "Title for a callout that introduces search suggestions in the address bar",
                },
              },
              paddingInline: "0 40px",
              fontSize: "0.85em",
            },
            width: "300px",
            padding: 16,
            position: "callout",
            subtitle: {
              raw: {
                $l10n: {
                  id: "messaging-new-tab-subtitle-tip-save-step-google",
                  text: "Type what you’re looking for in the address bar to search.",
                  comment:
                    "Subtitle for a callout that introduces search suggestions in the address bar (Google)",
                },
              },
              textAlign: "start",
              fontSize: "0.8em",
              marginBlock: "-4px 0",
            },
            primary_button: {
              label: {
                raw: {
                  $l10n: {
                    id: "messaging-try-it-label",
                    text: "Try it",
                    comment:
                      "Label for the button that dismisses a callout that introduces search suggestions in the address bar",
                  },
                },
                paddingBlock: "4px",
                paddingInline: "16px",
              },
              action: {
                type: "FOCUS_URLBAR",
                dismiss: true,
              },
            },
            secondary_button: {
              label: {
                raw: {
                  $l10n: {
                    id: "messaging-no-thanks-label",
                    text: "No thanks",
                    comment:
                      "Label for the button that dismisses a callout that introduces search suggestions in the address bar",
                  },
                },
              },
              action: {
                dismiss: true,
              },
            },
          },
        },
      ],
    },
    trigger: {
      id: "defaultBrowserCheck",
    },
    template: "feature_callout",
    frequency: {
      custom: [
        {
          cap: 1,
          period: 86400000 * 7,
        },
      ],
      lifetime: 3,
    },
    targeting:
      "source == 'newtab' && !isMajorUpgrade && !activeNotifications && userPrefs.cfrFeatures && previousSessionEnd && !hasActiveEnterprisePolicies",
  },
  {
    id: "TEST_CONTENT_ANCHOR",
    template: "feature_callout",
    content: {
      id: "TEST_CONTENT_ANCHOR",
      padding: "16",
      template: "multistage",
      backdrop: "transparent",
      transitions: false,
      disableHistoryUpdates: true,
      screens: [
        {
          id: "TEST_CONTENT_ANCHOR_SCREEN",
          anchors: [
            {
              selector:
                "#sidebar::%document% :root",
              panel_position: {
                anchor_attachment: "bottomcenter",
                callout_attachment: "topright",
              },
            },
          ],
          content: {
            position: "callout",
            width: "400px",
            padding: 16,
            title: {
              raw: "Test Content Anchor",
            },
            subtitle: {
              raw: "This callout is for testing content anchors.",
            },
            additional_button: {
              action: {
                dismiss: true,
              },
              label: {
                string_id: "dismiss-button-label",
                fontWeight: "590",
                fontSize: "11px",
              },
              style: "secondary",
            },
          },
        },
      ],
    },
    frequency: {
      lifetime: 2,
    },
  },
];

export const PanelTestProvider = {
  getMessages() {
    return Promise.resolve(
      MESSAGES().map(message => ({
        ...message,
        targeting: `providerCohorts.panel_local_testing == "SHOW_TEST"`,
      }))
    );
  },
};
