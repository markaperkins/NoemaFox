/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

const CFR_MESSAGES = [
  {
    id: "DOH_ROLLOUT_CONFIRMATION",
    groups: ["cfr-message-provider"],
    targeting: `
      "doh-rollout.enabled"|preferenceValue &&
      !"doh-rollout.disable-heuristics"|preferenceValue &&
      !"doh-rollout.skipHeuristicsCheck"|preferenceValue &&
      !"doh-rollout.doorhanger-decision"|preferenceValue
    `,
    template: "cfr_doorhanger",
    content: {
      skip_address_bar_notifier: true,
      persistent_doorhanger: true,
      anchor_id: "PanelUI-menu-button",
      layout: "icon_and_message",
      text: { string_id: "cfr-doorhanger-doh-body" },
      icon: "chrome://global/skin/icons/security.svg",
      buttons: {
        secondary: [
          {
            label: { string_id: "cfr-doorhanger-doh-secondary-button" },
            action: {
              type: "DISABLE_DOH",
            },
          },
        ],
        primary: {
          label: { string_id: "cfr-doorhanger-doh-primary-button-2" },
          action: {
            type: "ACCEPT_DOH",
          },
        },
      },
      bucket_id: "DOH_ROLLOUT_CONFIRMATION",
      heading_text: { string_id: "cfr-doorhanger-doh-header" },
      info_icon: {
        label: {
          string_id: "cfr-doorhanger-extension-sumo-link",
        },
        sumo_path: "extensionrecommendations",
      },
      notification_text: "Message from Firefox",
      category: "cfrFeatures",
    },
    trigger: {
      id: "openURL",
      patterns: ["*://*/*"],
    },
  },
  {
    id: "SAVE_LOGIN",
    groups: ["cfr-message-provider"],
    frequency: {
      lifetime: 3,
    },
    targeting:
      "(!type || type == 'save') && isFxAEnabled == true && usesFirefoxSync == false",
    template: "cfr_doorhanger",
    content: {
      layout: "icon_and_message",
      text: "Securely store and sync your passwords to all your devices.",
      icon: "chrome://browser/content/aboutlogins/icons/intro-illustration.svg",
      icon_class: "cfr-doorhanger-large-icon",
      buttons: {
        secondary: [
          {
            label: {
              string_id: "cfr-doorhanger-extension-cancel-button",
            },
            action: {
              type: "CANCEL",
            },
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
              data: {
                category: "general-cfrfeatures",
              },
            },
          },
        ],
        primary: {
          label: {
            value: "Turn on Sync",
            attributes: { accesskey: "T" },
          },
          action: {
            type: "OPEN_PREFERENCES_PAGE",
            data: {
              category: "sync",
              entrypoint: "cfr-save-login",
            },
          },
        },
      },
      bucket_id: "CFR_SAVE_LOGIN",
      heading_text: "Never Lose a Password Again",
      info_icon: {
        label: {
          string_id: "cfr-doorhanger-extension-sumo-link",
        },
        sumo_path: "extensionrecommendations",
      },
      notification_text: {
        string_id: "cfr-doorhanger-feature-notification",
      },
      category: "cfrFeatures",
    },
    trigger: {
      id: "newSavedLogin",
    },
  },
  {
    id: "UPDATE_LOGIN",
    groups: ["cfr-message-provider"],
    frequency: {
      lifetime: 3,
    },
    targeting:
      "type == 'update' && isFxAEnabled == true && usesFirefoxSync == false",
    template: "cfr_doorhanger",
    content: {
      layout: "icon_and_message",
      text: "Securely store and sync your passwords to all your devices.",
      icon: "chrome://browser/content/aboutlogins/icons/intro-illustration.svg",
      icon_class: "cfr-doorhanger-large-icon",
      buttons: {
        secondary: [
          {
            label: {
              string_id: "cfr-doorhanger-extension-cancel-button",
            },
            action: {
              type: "CANCEL",
            },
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
              data: {
                category: "general-cfrfeatures",
              },
            },
          },
        ],
        primary: {
          label: {
            value: "Turn on Sync",
            attributes: { accesskey: "T" },
          },
          action: {
            type: "OPEN_PREFERENCES_PAGE",
            data: {
              category: "sync",
              entrypoint: "cfr-update-login",
            },
          },
        },
      },
      bucket_id: "CFR_UPDATE_LOGIN",
      heading_text: "Never Lose a Password Again",
      info_icon: {
        label: {
          string_id: "cfr-doorhanger-extension-sumo-link",
        },
        sumo_path: "extensionrecommendations",
      },
      notification_text: {
        string_id: "cfr-doorhanger-feature-notification",
      },
      category: "cfrFeatures",
    },
    trigger: {
      id: "newSavedLogin",
    },
  },
  {
    id: "MILESTONE_MESSAGE",
    groups: ["cfr-message-provider"],
    template: "milestone_message",
    content: {
      layout: "short_message",
      category: "cfrFeatures",
      anchor_id: "tracking-protection-icon-container",
      skip_address_bar_notifier: true,
      bucket_id: "CFR_MILESTONE_MESSAGE",
      heading_text: { string_id: "cfr-doorhanger-milestone-heading2" },
      notification_text: "",
      text: "",
      buttons: {
        primary: {
          label: { string_id: "cfr-doorhanger-milestone-ok-button" },
          action: { type: "OPEN_PROTECTION_REPORT" },
          event: "PROTECTION",
        },
        secondary: [
          {
            label: { string_id: "cfr-doorhanger-milestone-close-button" },
            action: { type: "CANCEL" },
            event: "DISMISS",
          },
        ],
      },
    },
    targeting: "pageLoad >= 1",
    frequency: {
      lifetime: 7, // Length of privacy.contentBlocking.cfr-milestone.milestones pref
    },
    trigger: {
      id: "contentBlocking",
      params: ["ContentBlockingMilestone"],
    },
  },
  {
    id: "HEARTBEAT_TACTIC_2",
    groups: ["cfr-message-provider"],
    template: "cfr_urlbar_chiclet",
    content: {
      layout: "chiclet_open_url",
      category: "cfrHeartbeat",
      bucket_id: "HEARTBEAT_TACTIC_2",
      notification_text: "Improve Firefox",
      active_color: "#595e91",
      action: {
        url: "http://example.com/%VERSION%/",
        where: "tabshifted",
      },
    },
    targeting: "false",
    frequency: {
      lifetime: 3,
    },
    trigger: {
      id: "openURL",
      patterns: ["*://*/*"],
    },
  },
  {
    id: "HOMEPAGE_REMEDIATION_82",
    groups: ["cfr-message-provider"],
    frequency: {
      lifetime: 3,
    },
    targeting:
      "!homePageSettings.isDefault && homePageSettings.isCustomUrl && homePageSettings.urls[.host == 'google.com']|length > 0 && visitsCount >= 3 && userPrefs.cfrFeatures",
    template: "cfr_doorhanger",
    content: {
      layout: "icon_and_message",
      text: "Update your homepage to search Google while also being able to search your Firefox history and bookmarks.",
      icon: "chrome://global/skin/icons/search-glass.svg",
      buttons: {
        secondary: [
          {
            label: {
              string_id: "cfr-doorhanger-extension-cancel-button",
            },
            action: {
              type: "CANCEL",
            },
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
              data: {
                category: "general-cfrfeatures",
              },
            },
          },
        ],
        primary: {
          label: {
            value: "Activate now",
            attributes: {
              accesskey: "A",
            },
          },
          action: {
            type: "CONFIGURE_HOMEPAGE",
            data: {
              homePage: "default",
              newtab: "default",
              layout: {
                search: true,
                topsites: false,
                highlights: false,
                topstories: false,
              },
            },
          },
        },
      },
      bucket_id: "HOMEPAGE_REMEDIATION_82",
      heading_text: "A better search experience",
      info_icon: {
        label: {
          string_id: "cfr-doorhanger-extension-sumo-link",
        },
        sumo_path: "extensionrecommendations",
      },
      notification_text: {
        string_id: "cfr-doorhanger-feature-notification",
      },
      category: "cfrFeatures",
    },
    trigger: {
      id: "openURL",
      params: ["google.com", "www.google.com"],
    },
  },
  {
    id: "INFOBAR_ACTION_86",
    groups: ["cfr-message-provider"],
    targeting: "false",
    template: "infobar",
    content: {
      type: "global",
      text: { string_id: "default-browser-notification-message" },
      buttons: [
        {
          label: { string_id: "default-browser-notification-button" },
          primary: true,
          accessKey: "O",
          action: {
            type: "SET_DEFAULT_BROWSER",
          },
        },
      ],
    },
    trigger: { id: "defaultBrowserCheck" },
  },
  {
    id: "PREF_OBSERVER_MESSAGE_94",
    groups: ["cfr-message-provider"],
    targeting: "true",
    template: "infobar",
    content: {
      type: "global",
      text: "This is a message triggered when a pref value changes",
      buttons: [
        {
          label: "OK",
          primary: true,
          accessKey: "O",
          action: {
            type: "CANCEL",
          },
        },
      ],
    },
    trigger: { id: "preferenceObserver", params: ["foo.bar"] },
  },
];

export const CFRMessageProvider = {
  getMessages() {
    return Promise.resolve(CFR_MESSAGES.filter(msg => !msg.exclude));
  },
};
