/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

/* global RPMSendAsyncMessage */

export default class PasswordsCard {
  constructor(doc) {
    this.doc = doc;
  }

  /**
   * Initializes message listeners/senders.
   */
  init() {
    const savePasswordsButton = this.doc.getElementById(
      "save-passwords-button"
    );
    savePasswordsButton.addEventListener(
      "click",
      this.openAboutLogins.bind(this)
    );

    const managePasswordsButton = this.doc.getElementById(
      "manage-passwords-button"
    );
    managePasswordsButton.addEventListener(
      "click",
      this.openAboutLogins.bind(this)
    );
  }

  openAboutLogins() {
    const passwordsCard = this.doc.querySelector(".passwords-card");
    if (passwordsCard.classList.contains("has-logins")) {
      if (passwordsCard.classList.contains("breached-logins")) {
        this.doc.sendTelemetryEvent(
          "clickLwOpenButton",
          "manage_breached_passwords"
        );
      } else if (passwordsCard.classList.contains("no-breached-logins")) {
        this.doc.sendTelemetryEvent("clickLwOpenButton", "manage_passwords");
      }
    } else if (passwordsCard.classList.contains("no-logins")) {
      this.doc.sendTelemetryEvent("clickLwOpenButton", "save_passwords");
    }
    RPMSendAsyncMessage("OpenAboutLogins");
  }

  buildContent(data) {
    const { numLogins, potentiallyBreachedLogins } = data;
    const hasLogins = numLogins > 0;
    const title = this.doc.getElementById("passwords-title");
    const headerContent = this.doc.querySelector(
      "#passwords-header-content span"
    );
    const passwordsCard = this.doc.querySelector(".card.passwords-card");

    if (hasLogins) {
      passwordsCard.classList.remove("no-logins");
      passwordsCard.classList.add("has-logins");
      document.l10n.setAttributes(title, "passwords-title-logged-in");
      document.l10n.setAttributes(
        headerContent,
        "protection-report-passwords-local-description"
      );
      this.renderContentForLoggedInUser(numLogins, potentiallyBreachedLogins);
    } else {
      passwordsCard.classList.remove("has-logins");
      passwordsCard.classList.add("no-logins");
      document.l10n.setAttributes(title, "passwords-title");
      document.l10n.setAttributes(headerContent, "passwords-header-content");
    }

    const passwordsUI = document.querySelector(".card.passwords-card.loading");
    passwordsUI.classList.remove("loading");
  }

  /**
   * Displays strings indicating stored logins for a user.
   *
   * @param {number}  storedLogins
   *        The number of browser-stored logins.
   * @param {number}  potentiallyBreachedLogins
   *        The number of potentially breached logins.
   */
  renderContentForLoggedInUser(storedLogins, potentiallyBreachedLogins) {
    const passwordsScannedText = this.doc.getElementById(
      "passwords-scanned-text"
    );
    const passwordsScannedIcon = this.doc.getElementById(
      "passwords-scanned-icon"
    );
    const passwordsCard = this.doc.querySelector(".card.passwords-card");

    if (potentiallyBreachedLogins) {
      document.l10n.setAttributes(
        passwordsScannedText,
        "passwords-scanned-text-breached-logins",
        {
          count: potentiallyBreachedLogins,
        }
      );
      passwordsScannedIcon.setAttribute(
        "src",
        "chrome://browser/skin/protections/breached-password.svg"
      );
      passwordsCard.classList.add("breached-logins");
    } else {
      document.l10n.setAttributes(
        passwordsScannedText,
        "passwords-scanned-text-no-breached-logins",
        {
          count: storedLogins,
        }
      );
      passwordsScannedIcon.setAttribute(
        "src",
        "chrome://browser/skin/protections/resolved-breach.svg"
      );
      passwordsCard.classList.add("no-breached-logins");
    }
  }
}
