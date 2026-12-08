import type Browser from "webextension-polyfill"

declare global {
	// Safari provides the promise-based WebExtension API as a global.
	const browser: Browser.Browser
}

export {}
