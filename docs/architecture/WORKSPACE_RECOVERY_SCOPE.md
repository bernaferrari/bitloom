# Workspace recovery scope

The editor distinguishes an empty local document from an IndexedDB load or save
failure. Initial hydration is a mutation boundary. Once the workspace is editable,
Retry writes the current live Yjs document and its matching project fallback; it
never merges an older IndexedDB snapshot back into the live document.

The current local persistence format does not carry snapshot ancestry, so the app
cannot truthfully identify a divergence between IndexedDB and the project fallback.
It therefore does not display a fabricated conflict or recovery-required state.
Yjs collaboration merges concurrent edits. Provider/server rejection, permissions,
and recoverable remote snapshot divergence belong to the validated collaboration
protocol in Plan 006.

The 1,000 component-plus-wire threshold is a product advisory policy, not a measured
performance limit. Measured budgets and packed-vector scale gates belong to Plan 007.
