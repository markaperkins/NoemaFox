/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

const { TopSitesFeed } = ChromeUtils.importESModule(
  "resource://newtab/lib/TopSitesFeed.sys.mjs"
);
const { DiscoveryStreamFeed } = ChromeUtils.importESModule(
  "resource://newtab/lib/DiscoveryStreamFeed.sys.mjs"
);

add_task(async function test_sponsored_articles_are_ignored() {
  const feed = new DiscoveryStreamFeed();
  feed.cache = { get: async () => ({}) };
  const article = { id: 1, url: "https://example.com/article" };
  const { data } = await feed.filterBlocked([
    article,
    { id: 2, url: "https://example.com/ad", flight_id: "campaign" },
    { id: 3, url: "https://example.com/banner", type: "spoc" },
  ]);
  Assert.deepEqual(data, [article], "The article feed retains ordinary stories");
});

add_task(async function test_sponsored_shortcut_never_enters_local_defaults() {
  const feed = new TopSitesFeed();
  feed._getRemoteConfig = async () => [
    { url: "https://example.com/shortcut" },
    { url: "https://example.com/ad", sponsored_position: 1 },
    { url: "https://example.com/tracked", send_attribution_request: true },
  ];
  const defaults = await feed._readRemoteDefaults();
  Assert.deepEqual(
    defaults.map(site => site.url),
    ["https://example.com/shortcut"],
    "The feed retains ordinary shortcuts"
  );
});
