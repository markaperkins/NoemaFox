/* Any copyright is dedicated to the Public Domain.
 * http://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

function triggerSidebarToggleKeybind(win) {
  const modifiers =
    AppConstants.platform === "macosx"
      ? { ctrlKey: true }
      : { ctrlKey: true, altKey: true };
  EventUtils.synthesizeKey("x", modifiers, win);
}

add_task(
  async function test_aichat_sidebar_toggle_keybinding_in_smartwindow_fullpage() {
    let win;
    try {
      win = await openAIWindow();

      Assert.ok(!AIWindowUI.isSidebarOpen(win), "Should have sidebar closed");
      triggerSidebarToggleKeybind(win);
      Assert.ok(
        !AIWindowUI.isSidebarOpen(win),
        "Should have sidebar still closed"
      );
    } finally {
      if (win) {
        await BrowserTestUtils.closeWindow(win);
      }
    }
  }
);

add_task(
  async function test_aichat_sidebar_toggle_keybinding_in_smartwindow_sidebar() {
    let win;
    try {
      const { win: w } = await openAIWindowWithSidebar();
      win = w;

      const box = win.document.getElementById(AIWindowUI.BOX_ID);

      Assert.ok(AIWindowUI.isSidebarOpen(win), "Should have sidebar open");
      triggerSidebarToggleKeybind(win);
      await BrowserTestUtils.waitForMutationCondition(
        box,
        { attributes: true, attributeFilter: ["collapsed"] },
        () => !AIWindowUI.isSidebarOpen(win)
      );
      Assert.ok(!AIWindowUI.isSidebarOpen(win), "Should toggle sidebar closed");

      triggerSidebarToggleKeybind(win);
      await BrowserTestUtils.waitForMutationCondition(
        box,
        { attributes: true, attributeFilter: ["collapsed"] },
        () => AIWindowUI.isSidebarOpen(win)
      );
      Assert.ok(AIWindowUI.isSidebarOpen(win), "Should toggle sidebar open");
    } finally {
      if (win) {
        await BrowserTestUtils.closeWindow(win);
      }
    }
  }
);

/**
 * Test that AI chat sidebar is hidden in AI Window.
 */
add_task(async function test_other_sidebars_work_in_aiwindow() {
  await SpecialPowers.pushPrefEnv({
    set: [
      ["sidebar.revamp", true],
      ["browser.smartwindow.enabled", true],
    ],
  });

  const aiWin = await BrowserTestUtils.openNewBrowserWindow({ aiWindow: true });
  await aiWin.SidebarController.promiseInitialized;

  const result = await aiWin.SidebarController.show("viewHistorySidebar");
  Assert.equal(result, true, "History sidebar should open in AI Window");
  Assert.equal(
    aiWin.SidebarController.currentID,
    "viewHistorySidebar",
    "History sidebar should be the current sidebar"
  );

  aiWin.SidebarController.hide();
  await BrowserTestUtils.closeWindow(aiWin);
  await SpecialPowers.popPrefEnv();
});
