// Runtime shared by all content scripts: the current settings, kept up to date
// while the page is open, so popup changes apply without a reload.
import { STORAGE_KEY, defaultSettings, isActive, mergeSettings, type Feature, type Service } from "@/shared/settings"

export { parseAdTime, getCurrentEpisodeNumber } from "@/shared/parse"

let settings = defaultSettings()

const loaded = browser.storage.local.get(STORAGE_KEY).then((result) => {
	settings = mergeSettings(result[STORAGE_KEY])
})

browser.storage.onChanged.addListener((changes, areaName) => {
	if (areaName === "local" && changes[STORAGE_KEY]) settings = mergeSettings(changes[STORAGE_KEY].newValue)
})

// Resolves once the stored settings are loaded. Returns a check for one
// feature on this service.
export async function startService(service: Service) {
	await loaded
	console.log("%cAdSkipper", "color: #7c5cff; font-size: 2em;", service, settings)
	return (feature: Feature) => isActive(settings, service, feature)
}

export const observerConfig: MutationObserverInit = { attributes: true, childList: true, subtree: true }
