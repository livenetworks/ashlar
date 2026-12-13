// Shown next to a value when the framework has no mechanism for the question, or when the probe
// had to use a different one. Says what was used, never whether it is good.
export const NOTES = {
	mutation: {
		ashlar: 'JS state is not observed; schedule() is the refresh call'
	},
	'mutation.refreshed': {
		ashlar: 'fill() skips undefined'
	},
	derived: {
		ashlar: 'no derived values; plain functions called by the render function'
	},
	'discovery.on': {
		ashlar: 'no discovery; an effect belongs to one declared attribute'
	},
	coalescing: {
		ashlar: 'effect declared on an attribute'
	},
	'coalescing.abcUpdates': {
		ashlar: 'through createBatcher'
	},
	'stop.after': {
		ashlar: 'no stop call; the probe deleted the effect from the component\'s table'
	},
	'rootAttribute.component': {
		vue: 'no mechanism',
		svelte: 'no mechanism'
	},
	'innerHTML.component': {
		vue: 'no mechanism',
		svelte: 'no mechanism'
	},
	'removal.foreignEffect': {
		ashlar: 'effect of an attribute'
	},
	'removal.ownEffect': {
		ashlar: 'effect of an attribute'
	},
	shared: {
		ashlar: 'ln-data-store, ln-data-coordinator, three ln-list'
	},
	'input.typed': {
		ashlar: 'no input binding for component state'
	},
	'input.pushed': {
		ashlar: 'through schedule() and lnFill()'
	},
	'input.searchTyped': {
		ashlar: 'ln-search'
	},
	'input.searchPushed': {
		ashlar: 'ln-search'
	}
};
