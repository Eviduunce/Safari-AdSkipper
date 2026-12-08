import { describe, expect, it } from "vitest"
import { defaultSettings, isActive, mergeSettings } from "./settings"

describe("mergeSettings", () => {
	it("returns the defaults for empty or invalid storage", () => {
		expect(mergeSettings(undefined)).toEqual(defaultSettings())
		expect(mergeSettings("on")).toEqual(defaultSettings())
		expect(mergeSettings([])).toEqual(defaultSettings())
	})

	it("keeps stored booleans and fills in missing values", () => {
		const settings = mergeSettings({ enabled: false, features: { credits: false }, services: { netflix: false } })
		expect(settings.enabled).toBe(false)
		expect(settings.features).toEqual({ ads: true, intros: true, credits: false, stillWatching: true })
		expect(settings.services.netflix).toBe(false)
		expect(settings.services.prime).toBe(true)
	})

	it("ignores values of the wrong type and unknown keys", () => {
		const settings = mergeSettings({ enabled: "no", features: { ads: 0, unknown: false }, Netflix: { skipAd: false } })
		expect(settings).toEqual(defaultSettings())
	})
})

describe("isActive", () => {
	it("needs the master switch, the service and the feature", () => {
		const settings = defaultSettings()
		expect(isActive(settings, "netflix", "ads")).toBe(true)

		settings.features.ads = false
		expect(isActive(settings, "netflix", "ads")).toBe(false)
		expect(isActive(settings, "netflix", "intros")).toBe(true)

		settings.services.netflix = false
		expect(isActive(settings, "netflix", "intros")).toBe(false)
		expect(isActive(settings, "prime", "intros")).toBe(true)

		settings.enabled = false
		expect(isActive(settings, "prime", "intros")).toBe(false)
	})
})
