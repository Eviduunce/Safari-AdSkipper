import { describe, expect, it } from "vitest"
import { getCurrentEpisodeNumber, parseAdTime } from "./parse"

describe("parseAdTime", () => {
	it("parses minutes and seconds", () => {
		expect(parseAdTime("1:30")).toBe(90)
		expect(parseAdTime("Ad 0:15")).toBe(15)
	})

	it("returns false without a time", () => {
		expect(parseAdTime("")).toBe(false)
		expect(parseAdTime(null)).toBe(false)
		expect(parseAdTime("Ad")).toBe(false)
	})
})

describe("getCurrentEpisodeNumber", () => {
	it("takes the last number of the title", () => {
		expect(getCurrentEpisodeNumber("Season 2, Ep. 1")).toBe(1)
		expect(getCurrentEpisodeNumber("Staffel 2, F. 7")).toBe(7)
		expect(getCurrentEpisodeNumber("S2:E10")).toBe(10)
	})

	it("returns null without a number", () => {
		expect(getCurrentEpisodeNumber("Pilot")).toBe(null)
		expect(getCurrentEpisodeNumber(undefined)).toBe(null)
	})
})
