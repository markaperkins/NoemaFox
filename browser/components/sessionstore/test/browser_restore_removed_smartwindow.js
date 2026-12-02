/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

add_task(async function test_restore_window_without_smart_window() {
  const win = await BrowserTestUtils.openNewBrowserWindow();
  try {
    await setWindowState(
      win,
      {
        windows: [
          {
            isAIWindow: true,
            selected: 1,
            tabs: [
              {
                entries: [
                  {
                    url: "chrome://browser/content/aiwindow/firstrun.html",
                    triggeringPrincipal_base64,
                  },
                  { url: "about:robots", triggeringPrincipal_base64 },
                ],
                index: 1,
              },
              {
                entries: [{ url: "about:about", triggeringPrincipal_base64 }],
                index: 1,
              },
            ],
          },
        ],
      },
      true
    );

    Assert.ok(
      !win.document.documentElement.hasAttribute("ai-window"),
      "The saved window has ordinary browser chrome"
    );
    const restored = ss.getWindowState(win).windows[0];
    Assert.deepEqual(
      restored.tabs.map(tab => tab.entries.map(entry => entry.url)),
      [["about:newtab", "about:robots"], ["about:about"]],
      "The retired assistant page is replaced and normal history is preserved"
    );
  } finally {
    await BrowserTestUtils.closeWindow(win);
  }
});
