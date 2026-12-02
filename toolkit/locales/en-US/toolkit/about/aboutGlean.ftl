# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

### "Glean" should remain in English.

-glean-brand-name = Glean

about-glean-page-title2 = About { -glean-brand-name }
about-glean-header = About { -glean-brand-name }
about-glean-local-description = Use this page to inspect metrics recorded on this device. This browser keeps diagnostic metrics on your device.

about-glean-category-about-glean = About { -glean-brand-name }
about-glean-category-adhoc-testing = Ad Hoc Testing
about-glean-category-profiler = Using the Profiler
about-glean-category-about-data = About Data
about-glean-category-metrics-table = Metrics Table

# Do not translate strings between <code> </code> tags.
about-glean-adhoc-explanation2 =
  For more <i>ad hoc</i> testing,
  you can also determine the current value of a particular piece of instrumentation
  by opening a devtools console here on <code>about:glean</code>
  and using the <code>testGetValue()</code> API like
  <code>Glean.metricCategory.metricName.testGetValue()</code>
  for a metric named <code>metric.category.metric_name</code>.

# Do not translate strings between <code> </code> tags.
about-glean-adhoc-note =
  Please note that you are using the Glean JS API by using the devtools console.
  This means the metric category and metric name are formatted in
  <code>camelCase</code> unlike in the Rust and C++ APIs.

about-glean-profiler-explanation =
  To see when metrics were recorded, <a data-l10n-name="profiler-settings-link">open the { -profiler-brand-name } settings</a>
  and start a recording. In the captured profile, select <q>Marker Chart</q> and look under <q>Telemetry</q>.

about-glean-profiler-explanation-profiler =
  In the performance profile you can see all the metrics collected, when they were
  collected, and exactly what values were collected. By hovering on individual markers,
  you can verify that the correct value was collected and that collection happened at the right time.

about-glean-about-data-header = About Data
about-glean-about-data-description =
  There are a few different tools you can use to see your data, depending on
  what you are looking for.
about-glean-about-data-description-list-intro =
  Please reference the list below for specific use
  cases for each tool:

about-glean-about-data-list-item-about-telemetry =
  To browse the data being collected by legacy telemetry, please consult
  <a data-l10n-name="about-telemetry-link">about:telemetry</a>.
about-glean-about-data-list-item-profiler =
  To record a performance profile, open the <a data-l10n-name="profiler-settings-link">{ -profiler-brand-name } settings</a>.

about-glean-metrics-table-header = All Metrics
# This message refers to the category in which a given metric is recorded.
about-glean-metrics-table-header-category = Category
# This message refers to the name of a given metric.
about-glean-metrics-table-header-name = Name
# This message refers to a given metric's metric type.
about-glean-metrics-table-header-type = Type
# This message refers to the underlying value of a given metric.
about-glean-metrics-table-header-value = Value
# This message refers to the UI action buttons for a given metric.
about-glean-metrics-table-header-actions = Actions
about-glean-metrics-table-settings-button = Settings

# Settings for the metrics table and its visualizations in about:glean
about-glean-metrics-table-settings-title = Metrics Table Settings
about-glean-metrics-table-settings-category-general = General
about-glean-metrics-table-settings-hide-empty-value-rows = Hide empty value rows

about-glean-metrics-table-settings-category-visualizations = Visualizations
# This is a heading that is immediately followed by an example data visualization
about-glean-metrics-table-settings-visualization-example = Example

about-glean-metrics-table-settings-category-visualizations-histogram = Histogram
about-glean-metrics-table-settings-histograms-chart-max = Chart maximum height
# The maximum height after to which the y-values on the chart will be scaled
about-glean-metrics-table-settings-histograms-scaled-max = Scaled maximum height
about-glean-metrics-table-settings-histograms-box-padding = Box padding
about-glean-metrics-table-settings-histograms-chart-padding = Chart padding
about-glean-metrics-table-settings-histograms-left-padding = Additional left padding

about-glean-metrics-table-settings-category-visualizations-timeline = Timeline
about-glean-metrics-table-settings-timelines-height = Height
about-glean-metrics-table-settings-timelines-width = Width
about-glean-metrics-table-settings-timelines-chart-padding = Chart padding
# The radius of each circle denoting individual events recorded for an event metric
about-glean-metrics-table-settings-timelines-circle-radius = Circle radius
# The offset on the x-axis from the end of the horizontal line for the y-axis line
about-glean-metrics-table-settings-timelines-vertical-line-x-offset = Y-axis X offset
# The offset on the y-axis from the x-axis for the y-axis line
about-glean-metrics-table-settings-timelines-vertical-line-y-offset = Y-axis Y offset


# Label displayed near an input field that can be used to filter metrics
about-glean-label-for-filter-metrics = Filter
# This message sits alongside an input field, further describing its purpose.
# Category refers to the category in which a given metric is recorded.
# Name refers to the name of a given metric.
# Type refers to a given metric's metric type.
# Value refers to the underlying value of a given metric.
# "Simple type" refers to a value type that does not have deeply-nested data, such as a boolean, number, string, or list of strings.
about-glean-description-for-filter-metrics = This will filter the table below based on category, name, type, and value (if the value is a simple type).

about-glean-button-load-all = Load All Values
# A button that, when pressed, exports the data currently shown in the metrics table
about-glean-button-export-data = Export Data
about-glean-button-load-value = Load
# "Docs" is shorthand for "documentation"
about-glean-button-watch = Watch
# Meaning "to stop watching"
about-glean-button-unwatch = Unwatch

about-glean-no-data-to-display = No data to display.

# Do not translate strings between <code> </code> tags.
about-glean-dual-labeled-metric-warning = <code>DualLabeledCounter</code> metrics are not yet supported in the <code>about:glean</code> view.
about-glean-unknown-metric-type-warning = Unknown metric type.
