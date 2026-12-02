/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

"use strict";

requestLongerTimeout(2);

const { AboutProtectionsParent } = ChromeUtils.importESModule(
  "resource:///actors/AboutProtectionsParent.sys.mjs"
);
const ABOUT_LOGINS_URL = "about:logins";

add_task(async function testNoLoginsPasswordsCardUI() {
  const tab = await BrowserTestUtils.openNewForegroundTab({
    url: "about:protections",
    gBrowser,
  });
  const aboutLoginsPromise = BrowserTestUtils.waitForNewTab(
    gBrowser,
    ABOUT_LOGINS_URL
  );

  info(
    "Check that the correct passwords card content is displayed for non-logged in users."
  );
  await SpecialPowers.spawn(tab.linkedBrowser, [], async function () {
    await ContentTaskUtils.waitForCondition(() => {
      const passwordsCard = content.document.querySelector(".passwords-card");
      return ContentTaskUtils.isVisible(passwordsCard);
    }, "Passwords card for user with no logins is visible.");

    const passwordsHeaderContent = content.document.querySelector(
      "#passwords-header-content span"
    );
    await content.document.l10n.translateElements([passwordsHeaderContent]);
    is(
      passwordsHeaderContent.dataset.l10nId,
      "passwords-header-content",
      "passwordsHeaderContent contents should match l10n-id attribute set on the element"
    );

    const passwordsScannedWrapper = content.document.querySelector(
      ".passwords-scanned-wrapper"
    );
    ok(
      ContentTaskUtils.isHidden(passwordsScannedWrapper),
      "Passwords scanned wrapper is hidden"
    );

    const managePasswordsButton = content.document.querySelector(
      "#manage-passwords-button"
    );
    ok(
      ContentTaskUtils.isHidden(managePasswordsButton),
      "Manage passwords button is hidden"
    );

    const savePasswordsButton = content.document.querySelector(
      "#save-passwords-button"
    );
    ok(
      ContentTaskUtils.isVisible(savePasswordsButton),
      "Save passwords button is visible in the header"
    );
    info(
      "Click on the save passwords button and check that it opens about:logins in a new tab"
    );
    savePasswordsButton.click();
  });
  const loginsTab = await aboutLoginsPromise;
  info("about:logins was successfully opened in a new tab");
  gBrowser.removeTab(loginsTab);
  gBrowser.removeTab(tab);
});

add_task(async function testPasswordsCardUIWithLogins() {
  const tab = await BrowserTestUtils.openNewForegroundTab({
    url: "about:protections",
    gBrowser,
  });
  const aboutLoginsPromise = BrowserTestUtils.waitForNewTab(
    gBrowser,
    ABOUT_LOGINS_URL
  );

  info(
    "Add a login and check that passwords card content for a logged in user is displayed correctly"
  );
  await Services.logins.addLoginAsync(TEST_LOGIN1);
  await BrowserTestUtils.reloadTab(tab);

  await SpecialPowers.spawn(tab.linkedBrowser, [], async function () {
    await ContentTaskUtils.waitForCondition(() => {
      const hasLogins = content.document.querySelector(".passwords-card");
      return ContentTaskUtils.isVisible(hasLogins);
    }, "Passwords card for user with logins is visible");

    const passwordsTitle = content.document.querySelector("#passwords-title");
    await content.document.l10n.translateElements([passwordsTitle]);
    await ContentTaskUtils.waitForCondition(
      () => passwordsTitle.textContent == "Manage your passwords",
      "Waiting for Fluent to provide the title translation"
    );
    is(
      passwordsTitle.textContent,
      "Manage your passwords",
      "Correct passwords title is shown"
    );

    const passwordsHeaderContent = content.document.querySelector(
      "#passwords-header-content span"
    );
    await content.document.l10n.translateElements([passwordsHeaderContent]);
    is(
      passwordsHeaderContent.dataset.l10nId,
      "protection-report-passwords-local-description",
      "passwordsHeaderContent contents should match l10n-id attribute set on the element"
    );
    is(
      passwordsHeaderContent.textContent,
      "Your saved passwords are stored in this browser.",
      "The card describes where saved passwords are stored"
    );
    const icon = content.document.querySelector(".passwords-card .icon");
    await icon.decode();
    ok(icon.src.endsWith("/local-passwords.svg"), "The local artwork loads");

    const passwordsScannedWrapper = content.document.querySelector(
      ".passwords-scanned-wrapper"
    );
    ok(
      ContentTaskUtils.isVisible(passwordsScannedWrapper),
      "Passwords scanned wrapper is visible"
    );

    const passwordsScannedText = content.document.querySelector(
      "#passwords-scanned-text"
    );
    await content.document.l10n.translateElements([passwordsScannedText]);
    is(
      passwordsScannedText.textContent,
      "1 password stored securely.",
      "Correct passwords scanned text is shown"
    );

    const savePasswordsButton = content.document.querySelector(
      "#save-passwords-button"
    );
    ok(
      ContentTaskUtils.isHidden(savePasswordsButton),
      "Save passwords button is hidden"
    );

    const managePasswordsButton = content.document.querySelector(
      "#manage-passwords-button"
    );
    ok(
      ContentTaskUtils.isVisible(managePasswordsButton),
      "Manage passwords button is visible"
    );
    info(
      "Click on the manage passwords button and check that it opens about:logins in a new tab"
    );
    managePasswordsButton.click();
  });
  const loginsTab = await aboutLoginsPromise;
  info("about:logins was successfully opened in a new tab");
  gBrowser.removeTab(loginsTab);

  info(
    "Add another login and check that the scanned text about stored logins is updated after reload."
  );
  await Services.logins.addLoginAsync(TEST_LOGIN2);
  await BrowserTestUtils.reloadTab(tab);

  await SpecialPowers.spawn(tab.linkedBrowser, [], async function () {
    const passwordsScannedText = content.document.querySelector(
      "#passwords-scanned-text"
    ).textContent;
    ContentTaskUtils.waitForCondition(
      () =>
        passwordsScannedText.textContent ==
        "Your passwords are being stored securely.",
      "Correct passwords scanned text is shown"
    );
  });

  await Services.logins.removeLoginAsync(TEST_LOGIN1);
  await Services.logins.removeLoginAsync(TEST_LOGIN2);

  gBrowser.removeTab(tab);
});

add_task(async function testPasswordsCardUIWithBreachedLogins() {
  info(
    "Add a breached login and test that the passwords scanned text is displayed correctly"
  );
  const tab = await BrowserTestUtils.openNewForegroundTab({
    url: "about:protections",
    gBrowser,
  });
  await Services.logins.addLoginAsync(TEST_LOGIN1);

  info("Mock local breach data with a breached login to test the Passwords UI");
  AboutProtectionsParent.setTestOverride(mockGetLocalLoginData(1));
  await BrowserTestUtils.reloadTab(tab);

  await SpecialPowers.spawn(tab.linkedBrowser, [], async function () {
    const passwordsScannedText = content.document.querySelector(
      "#passwords-scanned-text"
    );
    ok(
      ContentTaskUtils.isVisible(passwordsScannedText),
      "Passwords scanned text is visible"
    );
    await ContentTaskUtils.waitForCondition(
      () =>
        passwordsScannedText.textContent ==
        "1 password may have been exposed in a data breach."
    );
    info("Correct passwords scanned text is shown");
  });

  info(
    "Mock local breach data with more than one breached login to test the Passwords UI"
  );
  AboutProtectionsParent.setTestOverride(mockGetLocalLoginData(2));
  await BrowserTestUtils.reloadTab(tab);
  await SpecialPowers.spawn(tab.linkedBrowser, [], async function () {
    const passwordsScannedText = content.document.querySelector(
      "#passwords-scanned-text"
    );
    ok(
      ContentTaskUtils.isVisible(passwordsScannedText),
      "Passwords scanned text is visible"
    );
    await ContentTaskUtils.waitForCondition(
      () =>
        passwordsScannedText.textContent ==
        "2 passwords may have been exposed in a data breach."
    );
    info("Correct passwords scanned text is shown");
  });

  AboutProtectionsParent.setTestOverride(null);
  await Services.logins.removeLoginAsync(TEST_LOGIN1);
  gBrowser.removeTab(tab);
});

add_task(async function testPasswordsCardPref() {
  const tab = await BrowserTestUtils.openNewForegroundTab({
    url: "about:protections",
    gBrowser,
  });

  info("Disable showing the Passwords card.");
  Services.prefs.setBoolPref(
    "browser.contentblocking.report.passwords.enabled",
    false
  );
  await BrowserTestUtils.reloadTab(tab);
  await SpecialPowers.spawn(tab.linkedBrowser, [], async function () {
    const passwordsCard = content.document.querySelector(".passwords-card");
    await ContentTaskUtils.waitForCondition(() => {
      return !passwordsCard["data-enabled"];
    }, "Passwords card is not enabled.");

    ok(ContentTaskUtils.isHidden(passwordsCard), "Passwords card is hidden.");
  });

  // Set the pref back to displaying the card.
  Services.prefs.setBoolPref(
    "browser.contentblocking.report.passwords.enabled",
    true
  );
  gBrowser.removeTab(tab);
});
