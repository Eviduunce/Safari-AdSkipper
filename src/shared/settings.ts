// Settings shared by the popup and the content scripts. Kept free of browser
// APIs so it can be unit tested.

export const SERVICES = ["netflix", "prime", "disney", "max", "paramount", "crunchyroll"] as const
export type Service = (typeof SERVICES)[number]

export const SERVICE_NAMES: Record<Service, string> = {
	netflix: "Netflix",
	prime: "Prime Video",
	disney: "Disney+",
	max: "HBO Max",
	paramount: "Paramount+",
	crunchyroll: "Crunchyroll",
}

export const FEATURES = ["ads", "intros", "credits", "stillWatching"] as const
export type Feature = (typeof FEATURES)[number]

export type Settings = {
	enabled: boolean
	features: Record<Feature, boolean>
	services: Record<Service, boolean>
}

// Its own key, so settings left behind by other extensions are never read.
export const STORAGE_KEY = "adskipper"

export function defaultSettings(): Settings {
	return {
		enabled: true,
		features: { ads: true, intros: true, credits: true, stillWatching: true },
		services: { netflix: true, prime: true, disney: true, max: true, paramount: true, crunchyroll: true },
	}
}

// Takes whatever is in storage and returns complete settings: unknown keys are
// dropped, missing or invalid values fall back to the defaults.
export function mergeSettings(stored: unknown): Settings {
	const settings = defaultSettings()
	if (!isRecord(stored)) return settings
	if (typeof stored.enabled === "boolean") settings.enabled = stored.enabled
	for (const feature of FEATURES) {
		const value = isRecord(stored.features) ? stored.features[feature] : undefined
		if (typeof value === "boolean") settings.features[feature] = value
	}
	for (const service of SERVICES) {
		const value = isRecord(stored.services) ? stored.services[service] : undefined
		if (typeof value === "boolean") settings.services[service] = value
	}
	return settings
}

export function isActive(settings: Settings, service: Service, feature: Feature) {
	return settings.enabled && settings.services[service] && settings.features[feature]
}

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null && !Array.isArray(value)
}
