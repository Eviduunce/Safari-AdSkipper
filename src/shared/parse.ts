// Parses an ad countdown such as "1:30" to seconds (90). Returns false when
// there is no number in the text.
export function parseAdTime(adTimeText: string | null | undefined): number | false {
	if (!adTimeText) return false
	const adTime =
		Number.parseInt(/:\d+/.exec(adTimeText)?.[0].substring(1) ?? "") +
		Number.parseInt(/\d+/.exec(adTimeText)?.[0] ?? "") * 60
	if (Number.isNaN(adTime)) return false
	return adTime
}

// Episode number from a player title such as "Season 2, Ep. 1" or "Staffel 2,
// F. 1": the last number in the text.
export function getCurrentEpisodeNumber(title: string | null | undefined) {
	if (!title) return null
	const nums = title.match(/\d+/g)?.map(Number) ?? []
	if (nums.length === 0) return null
	return nums.at(-1)
}
