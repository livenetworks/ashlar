// ==========================================================================
// Ashlar — Master Components Entry (Pure JavaScript)
// ==========================================================================
// All autonomous components are registered here.
// Stylesheets are separate and explicit (dist/ashlar.css, dist/ashlar-core.css).
// ==========================================================================

// JS Components
import './http/src/http.js';
// include must be the FIRST registerComponent caller: under `defer` the
// readyState is already 'interactive', so every registerComponent takes the
// synchronous boot branch during module evaluation, and include's sweep has
// to raise the boot gate before any other component sweeps. It sits AFTER
// http because its own fetch must go through the wrapped window.fetch.
import './include/src/include.js';
import './form/src/form.js';
// validate must attach its submit listener before ajax's: a <form>
// can carry both data-ashlar-validate fields and data-ashlar-ajax, and
// same-target same-event listeners fire in registration order.
// validate's validation gate has to run first so ajax can see
// e.defaultPrevented. data-coordinator's own write-claim listener is
// unaffected by this ordering — it lives on `document` (bubble phase),
// strictly after every listener registered directly on the form itself.
import './validate/src/validate.js';
import './ajax/src/ajax.js';
import './router/src/router.js';
import './modal/src/modal.js';
import './ui-coordinator/src/ui-coordinator.js';
import './number/src/number.js';
import './date/src/date.js';
import './nav/src/nav.js';
// persist installs its restore/save sink (setPersistSink) into
// core's shared findElements hook — see components/persist. It
// must import before any of its five owning components below
// (tabs, toggle, filter, search, sort) so the sink exists
// before their own registerComponent() boot sweeps run. This is a plain
// import-order requirement, not a boot gate — persist does not hold
// or delay any other component's initialization.
import './persist/src/persist.js';
import './tabs/src/tabs.js';
import './toggle/src/toggle.js';
import './accordion/src/accordion.js';
import './dropdown/src/dropdown.js';
import './popover/src/popover.js';
import './tooltip/src/tooltip.js';
import './toast/src/toast.js';
import './upload/src/upload.js';
import './obfuscator/src/obfuscator.js';
import './external-links/src/external-links.js';
import './link/src/link.js';
import './scroll/src/scroll.js';
import './scrollspy/src/scrollspy.js';
import './count/src/count.js';
import './reveal/src/reveal.js';
import './typewriter/src/typewriter.js';
import './marquee/src/marquee.js';
import './key/src/key.js';
import './progress/src/progress.js';
import './filter/src/filter.js';
import './search/src/search.js';
import './sort/src/sort.js';
import './table/src/table.js';
import './table/resize/src/table-resize.js';
import './table/columns/src/table-columns.js';
import './table/select/src/table-select.js';
import './table-coordinator/src/table-coordinator.js';
import './list/src/list.js';
import './circular-progress/src/circular-progress.js';
import './sortable/src/sortable.js';
import './picklist/src/picklist.js';
import './confirm/src/confirm.js';
// repeater imports before translations so on a shared form ashlar-fill,
// repeated rows are built before translations clones active language fields.
import './repeater/src/repeater.js';
import './translations/src/translations.js';
import './autosave/src/autosave.js';
import './editor/src/editor.js';
import './fill/src/fill.js';
import './slug/src/slug.js';
import './time/src/time.js';
import './data-store/src/data-store.js';
import './api-connector/src/api-connector.js';
import './couchdb-connector/src/couchdb-connector.js';
import './websocket-connector/src/websocket-connector.js';
import './data-coordinator/src/data-coordinator.js';
import './api-queue/src/api-queue.js';
import './chart/src/chart.js';
import './options/src/options.js';
import './stat/src/stat.js';
import './icon/src/icon.js';
import './debug/src/debug.js';
