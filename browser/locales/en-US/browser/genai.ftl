# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

## Link previews

# ‘min’ is short for “minute”
# ‘mins’ is short for “minutes”
# An estimate for how long it takes to read an article,
# expressed as a range covering both slow and fast readers.
# Variables:
#   $rangePlural (String): The plural category of the range, using the same set as for numbers.
#   $range (String): The range of minutes as a localised string. Examples: "3-7", "~1".
link-preview-reading-time =
    { $rangePlural ->
        [one] { $range } min reading time
       *[other] { $range } mins reading time
    }

# Error message displayed when a link preview cannot be generated
link-preview-error-message-v2 = { -brand-short-name } can’t preview this link

# Text for the link to visit the original URL when in error state
link-preview-visit-link = Visit link

# Button that opens the Link Preview settings
link-preview-settings-button =
    .title = Link Preview Settings

link-preview-settings-enable =
    .label = Enable link previews
    .description = See the page title, description, and more when you use the shortcut or right-click on a link.
link-preview-settings-long-press =
    .label = Shortcut: Click and hold the link for 1 second (long press)
