.. _browser-search-telemetry:

Search UI Telemetry
===================

This section describes existing telemetry probes measuring interaction with
search engines from the browser UI.

This document only covers Legacy telemetry, not Glean telemetry.
Glean metrics are self-documenting and can be looked up in the Glean dictionary.

Other search-related telemetry is recorded by Toolkit such as search service
telemetry and telemetry related to fetching search suggestions. Toolkit search
telemetry is relevant to Firefox as well as other consumers of Toolkit. See
:doc:`/toolkit/search/Telemetry` in the Toolkit documentation for details.

.. contents::
   :depth: 2


Glossary
--------

SAP
  Search Access Point, a search that a user performs by visiting
  via one of Firefox's access points. The search may or may not have an
  associated partner code.

SERP
  A search engine results page.

Persisted Search
  When a user has the following preference values (only applies
  when the search bar isn't present in any toolbar or overflow panel):

    - ``browser.urlbar.showSearchTerms.enabled``: ``true``
    - ``browser.urlbar.showSearchTerms.featureGate``: ``true``

  and does the following:

    - Starts a search from the urlbar or context menu.
    - Loads the default search engine results page.

  the search term will persist in the Urlbar, causing it to enter a Persisted Search state.

Search probes relevant to front-end searches
--------------------------------------------

The Address Bar is an integral part of search and has `additional telemetry of its own`_.

BrowserSearchTelemetry.sys.mjs
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

This telemetry is handled by `BrowserSearchTelemetry.sys.mjs`_.

sap.counts
^^^^^^^^^^

  See the `sap.counts Event documentation`_ for more information.

SEARCH_COUNTS - SAP usage
^^^^^^^^^^^^^^^^^^^^^^^^^

  Note: This probe is reflected into the Glean probe ``sap.deprecated_counts``,
  which should not be used for ongoing measurements. Use the new ``sap.counts``
  event instead.

  This histogram tracks search engines and Search Access Points. It is augmented
  by multiple SAPs, including the urlbar.
  It's a keyed histogram, the keys are strings made up of search engine names
  and SAP names, for example ``google.urlbar``.
  For each key, this records the count of searches made using that engine and SAP.
  SAP names can be:

    - ``alias`` This is when using an alias (like ``@google``) in the urlbar.
      Note there is often confusion between the terms alias and keyword, and
      they may be used inappropriately: aliases refer to search engines, while
      keywords refer to bookmarks. We expect no results for this SAP in Firefox
      83+, since urlbar-searchmode replaces it.
    - ``abouthome``
    - ``contextmenu``
    - ``newtab``
    - ``searchbar``
    - ``system``
    - ``urlbar`` Except aliases and search mode.
    - ``urlbar-handoff`` Used when searching from about:newtab.
    - ``urlbar-persisted`` Used when searching from the Urlbar while it
      was in a Persisted Search state.
    - ``urlbar-searchmode`` Used when the Urlbar is in search mode or the search
      was started using the unified search button popup.
    - ``webextension``

browser.engagement.navigation.*
^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^

  These keyed scalars track search through different SAPs, for example the
  urlbar is tracked by ``browser.engagement.navigation.urlbar``.
  It counts loads triggered in a subsession from the specified SAP, broken down
  by the originating action.
  Possible SAPs are:

    - ``urlbar``  Except search mode.
    - ``urlbar_handoff`` Used when searching from about:newtab.
    - ``urlbar_persisted`` Used when searching from the Urlbar while it
      was in a Persisted Search state.
    - ``urlbar_searchmode``  Used when the Urlbar is in search mode.
    - ``searchbar``
    - ``about_home``
    - ``about_newtab``
    - ``contextmenu``
    - ``webextension``
    - ``system`` Indicates a search from the command line.

  Recorded actions may be:

    - ``search``
      Used for any search from ``contextmenu``, ``system`` and ``webextension``.
    - ``search_alias``
      For ``urlbar``, indicates the user confirmed a search through an alias.
    - ``search_enter``
      For ``about_home`` and ``about:newtab`` this counts any search.
      For the other SAPs it tracks typing and then pressing Enter.
    - ``search_formhistory``
      For ``urlbar``, indicates the user picked a form history result.
    - ``search_oneoff``
      For ``urlbar`` or ``searchbar``, indicates the user confirmed a search
      using a one-off button.
    - ``search_suggestion``
      For ``urlbar`` or ``searchbar``, indicates the user confirmed a search
      suggestion.

.. _additional telemetry of its own: /browser/urlbar/telemetry.html
.. _BrowserSearchTelemetry: :searchfox:`browser/components/search/BrowserSearchTelemetry.sys.mjs`
.. _sap.counts Event documentation: https://dictionary.telemetry.mozilla.org/apps/firefox_desktop/metrics/sap_counts
