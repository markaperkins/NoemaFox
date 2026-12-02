/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

const NOEMAFOX_WELCOME = {
  id: "NOEMAFOX_WELCOME",
  template: "multistage",
  skipFxA: true,
  transitions: false,
  backdrop:
    "center / cover no-repeat url(chrome://branding/content/noema-wallpaper.webp) #10171d",
  screens: [
    {
      id: "AW_NOEMAFOX_WELCOME",
      content: {
        position: "center",
        logo: {
          imageURL: "chrome://activity-stream/content/data/content/assets/splash-logo.svg",
          height: "96px",
          width: "96px",
        },
        title: { string_id: "noemafox-welcome-title" },
        subtitle: { string_id: "noemafox-welcome-subtitle" },
        primary_button: {
          label: { string_id: "noemafox-welcome-continue" },
          action: { navigate: true },
        },
      },
    },
  ],
};

export const AboutWelcomeDefaults = {
  getDefaults() {
    return structuredClone(NOEMAFOX_WELCOME);
  },
};
