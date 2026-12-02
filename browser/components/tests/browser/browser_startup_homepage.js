/* Any copyright is dedicated to the Public Domain.
 * http://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

async function checkArgs(message, expect, prefs = {}) {
  info(`Setting prefs: ${JSON.stringify(prefs)}`);
  await SpecialPowers.pushPrefEnv({
    set: Object.entries(prefs).map(keyVal => {
      if (typeof keyVal[1] == "object") {
        keyVal[1] = JSON.stringify(keyVal[1]);
      }
      return keyVal;
    }),
  });

  // Check the defaultArgs for startup behavior
  Assert.equal(
    Cc["@mozilla.org/browser/clh;1"]
      .getService(Ci.nsIBrowserHandler)
      .getFirstWindowArgs(),
    expect,
    message
  );
}

add_task(async function test_retired_startup_override() {
  await checkArgs("No homepage opens when startup is blank", "about:blank");

  await checkArgs("The local homepage opens at startup", "about:home", {
    "browser.startup.page": 1,
  });

  await checkArgs(
    "A saved promotion cannot replace the homepage",
    "about:home",
    {
      "browser.startup.homepage_override.once": {
        url: "https://www.mozilla.org/",
        expire: Date.now() + 60_000,
      },
    }
  );

  await checkArgs(
    "The configured version page still opens without the saved promotion",
    "about:welcome|about:home",
    {
      "browser.startup.homepage_override.mstone": "1.0",
      "startup.homepage_override_url": "about:welcome",
      "startup.homepage_override_url_nimbus": "https://www.mozilla.org/",
      "startup.homepage_override_nimbus_minVersion": "1",
    }
  );
});
