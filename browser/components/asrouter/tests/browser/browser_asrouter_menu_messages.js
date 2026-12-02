/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

const { MenuMessage } = ChromeUtils.importESModule(
  "resource:///modules/asrouter/MenuMessage.sys.mjs"
);
const { SpecialMessageActions } = ChromeUtils.importESModule(
  "resource://messaging-system/lib/SpecialMessageActions.sys.mjs"
);
const { AppMenuNotifications } = ChromeUtils.importESModule(
  "resource://gre/modules/AppMenuNotifications.sys.mjs"
);

const SOURCE = MenuMessage.SOURCES.APP_MENU;
const TRIGGER = { context: { source: SOURCE } };

function buildDefaultCtaMessage(layout = "column") {
  return {
    id: `TEST_DEFAULT_CTA_${layout.toUpperCase()}`,
    template: "menu_message",
    content: {
      layout,
      messageType: "default_cta",
      primaryText: "Make NoemaFox your default browser",
      primaryActionText: "Set as default",
      primaryAction: { type: "CANCEL" },
      closeAction: { type: "CANCEL" },
      secondaryText: "Open links from other apps in NoemaFox.",
      logoURL: "chrome://branding/content/about-logo.svg",
      imageURL:
        "chrome://browser/content/asrouter/assets/noemafox-default-illustration.svg",
    },
  };
}

async function hideMenu() {
  if (PanelUI.panel.state === "open") {
    const hidden = BrowserTestUtils.waitForEvent(PanelUI.panel, "popuphidden");
    PanelUI.hide();
    await hidden;
  }
}

async function openMenu() {
  const shown = BrowserTestUtils.waitForEvent(PanelUI.panel, "ViewShown");
  PanelUI.show();
  await shown;
}

function getMenuMessage() {
  return PanelUI.mainView.querySelector("menu-message");
}

add_setup(() => {
  registerCleanupFunction(hideMenu);
});

add_task(async function test_app_menu_trigger() {
  const spy = sinon.spy(ASRouter, "sendTriggerMessage");
  try {
    await openMenu();
    Assert.ok(
      spy.calledWithMatch({
        browser: gBrowser.selectedBrowser,
        id: "menuOpened",
        context: { source: SOURCE, browserIsSelected: true },
      }),
      "Opening the app menu triggers a message check."
    );
  } finally {
    spy.restore();
    await hideMenu();
  }
});

add_task(async function test_app_menu_message_layout_and_actions() {
  const action = sinon.stub(SpecialMessageActions, "handleAction");
  try {
    for (const layout of ["row", "column", "simple"]) {
      const message = buildDefaultCtaMessage(layout);
      await openMenu();
      await MenuMessage.showMenuMessage(
        gBrowser.selectedBrowser,
        message,
        TRIGGER
      );
      const element = getMenuMessage();
      Assert.ok(element, `The ${layout} message is present.`);
      await element.updateComplete;
      Assert.ok(BrowserTestUtils.isVisible(element), "The message is visible.");
      Assert.equal(element.layout, layout);
      Assert.equal(element.primaryText, message.content.primaryText);
      Assert.equal(element.buttonText, message.content.primaryActionText);
      Assert.equal(element.dataset.navigableWithTabOnly, "true");
      Assert.equal(
        PanelUI.mainView.getAttribute(
          MenuMessage.SHOWING_SET_TO_DEFAULT_MENU_MESSAGE_ATTR
        ),
        message.id
      );
      if (layout === "simple") {
        Assert.equal(
          getComputedStyle(element.shadowRoot.getElementById("secondary"))
            .display,
          "none"
        );
        const hidden = BrowserTestUtils.waitForEvent(
          PanelUI.panel,
          "popuphidden"
        );
        element.shadowRoot.getElementById("primary-button").click();
        await hidden;
      } else {
        Assert.equal(element.secondaryText, message.content.secondaryText);
        element.shadowRoot.getElementById("close-button").click();
        Assert.ok(!getMenuMessage(), "Dismiss removes the message.");
        await hideMenu();
      }
    }
    Assert.equal(action.callCount, 3, "Each interaction dispatches its action.");
  } finally {
    action.restore();
    await hideMenu();
  }
});

add_task(async function test_app_menu_notification_precedence() {
  const message = buildDefaultCtaMessage();
  AppMenuNotifications.showNotification("update-restart");
  try {
    await MenuMessage.showMenuMessage(
      gBrowser.selectedBrowser,
      message,
      TRIGGER
    );
    Assert.ok(!getMenuMessage(), "An active notification takes precedence.");
  } finally {
    AppMenuNotifications.removeNotification("update-restart");
  }
});
