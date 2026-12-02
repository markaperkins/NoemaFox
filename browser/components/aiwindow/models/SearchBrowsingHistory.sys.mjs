/**
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { sanitizeUntrustedContent } from "moz-src:///browser/components/aiwindow/models/ChatUtils.sys.mjs";

const lazy = {};
ChromeUtils.defineESModuleGetters(lazy, {
  PlacesUtils: "resource://gre/modules/PlacesUtils.sys.mjs",
});

/**
 * Convert ISO timestamp string to microseconds (moz_places format / PRTime).
 *
 * @param {string|null} iso
 * @returns {number|null}
 */
function isoToMicroseconds(iso) {
  if (!iso) {
    return null;
  }
  const ms = new Date(iso).getTime();
  return Number.isFinite(ms) ? ms * 1000 : null;
}

/**
 * A history row from the moz_places databases, normalized for usage.
 *
 * @typedef {object} HistoryRow
 * @property {string} title - Sanitized title (falls back to URL if missing).
 * @property {string} url - Page URL.
 * @property {string|null} visitDate - ISO timestamp of last visit, or null.
 * @property {number} visitCount - Number of visits (defaults to 0).
 * @property {number} relevanceScore - Frecency score.
 * @property {string|null} thumbnail - og:image URL from moz_places.preview_image_url,
 *   or null when none is recorded or the row came from a Places history node.
 */

/**
 * Normalize a history row from either:
 * - a SQL result (mozIStorageRow), or
 * - Places history node (plain object from nsINavHistoryResultNode).
 *
 * @param {object} row
 * @param {boolean} [fromNode=false]  // true if row came from Places node
 * @returns {HistoryRow}              // normalized history entry
 */
function buildHistoryRow(row, fromNode = false) {
  let title, url, visitDateIso, visitCount, frecency, thumbnail;

  if (!fromNode) {
    title = row.getResultByName("title");
    url = row.getResultByName("url");
    visitCount = row.getResultByName("visit_count");
    frecency = row.getResultByName("frecency");
    thumbnail = row.getResultByName("preview_image_url") || null;

    // convert last_visit_date to ISO format
    const lastVisitRaw = row.getResultByName("last_visit_date");
    // last_visit_date is in microseconds from moz_places
    if (typeof lastVisitRaw === "number") {
      visitDateIso = new Date(Math.round(lastVisitRaw / 1000)).toISOString();
    } else if (lastVisitRaw instanceof Date) {
      visitDateIso = lastVisitRaw.toISOString();
    } else {
      visitDateIso = null;
    }
  } else {
    // from basic / Places history node (nsINavHistoryResultNode)
    title = row.title;
    url = row.uri;
    visitCount = row.accessCount;
    frecency = row.frecency;
    // nsINavHistoryResultNode doesn't expose preview_image_url.
    thumbnail = null;

    // convert time to ISO format
    const lastVisitDate = lazy.PlacesUtils.toDate(row.time);
    visitDateIso = lastVisitDate ? lastVisitDate.toISOString() : null;
  }

  return {
    title: sanitizeUntrustedContent(title || url),
    url,
    visitDate: visitDateIso, // ISO timestamp format
    visitCount: visitCount || 0,
    relevanceScore: frecency || 0,
    thumbnail,
  };
}

/**
 * Searches browsing history within a time range.
 *
 * @param {object} params
 * @param {number|null} params.startTs
 * @param {number|null} params.endTs
 * @param {number} params.historyLimit
 * @returns {Promise<HistoryRow[]>}
 */
async function searchBrowsingHistoryTimeRange({
  startTs,
  endTs,
  historyLimit,
}) {
  const results = [];
  await lazy.PlacesUtils.withConnectionWrapper(
    "SearchBrowsingHistory:searchBrowsingHistoryTimeRange",
    async db => {
      const stmt = await db.executeCached(
        `
          SELECT id,
                 title,
                 url,
                 NULL AS distance,
                 visit_count,
                 frecency,
                 last_visit_date,
                 preview_image_url
          FROM moz_places
          WHERE frecency <> 0
          AND hidden = 0
          AND (:startTs IS NULL OR last_visit_date >= :startTs)
          AND (:endTs IS NULL OR last_visit_date <= :endTs)
          ORDER BY last_visit_date DESC, frecency DESC
          LIMIT :limit
        `,
        {
          startTs,
          endTs,
          limit: historyLimit,
        }
      );

      for (let row of stmt) {
        results.push(row);
      }
    }
  );

  const rows = [];
  for (let row of results) {
    rows.push(buildHistoryRow(row));
  }
  return rows;
}

/**
 * Browsing history search using the default Places history search.
 *
 * @param {object} params
 * @param {string} params.searchTerm
 * @param {number|null} params.startTs
 * @param {number|null} params.endTs
 * @param {number} params.historyLimit
 * @returns {Promise<HistoryRow[]>}
 */
async function searchBrowsingHistoryBasic({
  searchTerm,
  startTs = null,
  endTs = null,
  historyLimit,
}) {
  let root;
  let openedRoot = false;

  try {
    const currentHistory = lazy.PlacesUtils.history;
    const query = currentHistory.getNewQuery();
    const opts = currentHistory.getNewQueryOptions();

    // Use Places' built-in text filtering
    query.searchTerms = searchTerm;

    // Add time range filter
    if (startTs !== null) {
      query.beginTime = startTs;
      query.beginTimeReference = Ci.nsINavHistoryQuery.TIME_RELATIVE_EPOCH;
    }
    if (endTs !== null) {
      query.endTime = endTs;
      query.endTimeReference = Ci.nsINavHistoryQuery.TIME_RELATIVE_EPOCH;
    }

    // Simple URI results, ranked by frecency
    opts.resultType = Ci.nsINavHistoryQueryOptions.RESULTS_AS_URI;
    opts.sortingMode = Ci.nsINavHistoryQueryOptions.SORT_BY_FRECENCY_DESCENDING;
    opts.maxResults = historyLimit;
    opts.excludeQueries = false;
    opts.queryType = Ci.nsINavHistoryQueryOptions.QUERY_TYPE_HISTORY;

    const result = currentHistory.executeQuery(query, opts);
    root = result.root;

    if (!root.containerOpen) {
      root.containerOpen = true;
      openedRoot = true;
    }

    const rows = [];
    for (let i = 0; i < root.childCount && rows.length < historyLimit; i++) {
      const node = root.getChild(i);
      rows.push(buildHistoryRow(node, true));
    }
    return rows;
  } catch (error) {
    console.error("Error searching browser history:", error);
    return [];
  } finally {
    if (root && openedRoot) {
      root.containerOpen = false;
    }
  }
}

/**
 * @typedef {object} HistorySearchSummary
 * @property {string} searchTerm - The search term.
 * @property {number} count - The history count.
 * @property {HistoryRow[]} results - The history row results.
 * @property {string} [message] - A message if there are no results.
 * @property {string} [error] - An error message if there is an error.
 */

/**
 * Searches browsing history by keyword or time range.
 *
 * @param {object} params
 *  The search parameters.
 * @param {string} params.searchTerm
 *  The search string. If null or empty, text search is skipped and results are
 *  filtered by time range and sorted by last_visit_date and frecency.
 * @param {string|null} params.startTs
 *  Optional local ISO-8601 start timestamp (e.g. "2025-11-07T09:00:00").
 * @param {string|null} params.endTs
 *  Optional local ISO-8601 end timestamp (e.g. "2025-11-07T09:00:00").
 * @param {number} params.historyLimit
 *  Maximum number of history results to return.
 * @returns {Promise<HistorySearchSummary>}
 *  A promise resolving to an object with the search term and history results.
 *  Includes `count` when matches exist, a `message` when none are found, or an
 *  `error` string on failure.
 */
export async function searchBrowsingHistory({
  searchTerm = "",
  startTs = null,
  endTs = null,
  historyLimit = 15,
}) {
  /** @type {HistoryRow[]} */
  let rows = [];

  try {
    // Convert ISO timestamp strings to microseconds to match the format used in moz_places / PRTime
    const startUs = isoToMicroseconds(startTs);
    const endUs = isoToMicroseconds(endTs);

    if (!searchTerm?.trim()) {
      // Plain time-range search (no searchTerm)
      rows = await searchBrowsingHistoryTimeRange({
        startTs: startUs,
        endTs: endUs,
        historyLimit,
      });
    } else {
      rows = await searchBrowsingHistoryBasic({
        searchTerm,
        startTs: startUs,
        endTs: endUs,
        historyLimit,
      });
    }

    if (rows.length === 0) {
      return {
        searchTerm,
        count: 0,
        results: [],
        message: searchTerm
          ? `No browser history found for "${searchTerm}".`
          : "No browser history found in the requested time range.",
      };
    }

    // Return as JSON string with metadata
    return {
      searchTerm,
      count: rows.length,
      results: rows,
    };
  } catch (error) {
    console.error("Error searching browser history:", error);
    return {
      searchTerm,
      count: 0,
      results: [],
      error: `Error searching browser history: ${error.message}`,
    };
  }
}
