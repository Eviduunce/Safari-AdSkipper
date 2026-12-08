import type { Feature } from "@/shared/settings"
import { getCurrentEpisodeNumber, observerConfig, startService } from "./common"

let on: (feature: Feature) => boolean = () => false
let lastAdTimeText = 0
let curVideoTitle: string | null = null

// Netflix does not let ads be seeked past, so they are played fast and muted.
const AD_PLAYBACK_RATE = 8
let adActive = false
let rateBeforeAd = 1
let mutedBeforeAd = false

async function startNetflix() {
	on = await startService("netflix")
	setInterval(Netflix_SkipAds, 100)
	new MutationObserver(Netflix).observe(document, observerConfig)
}

function Netflix() {
	curVideoTitle = getTitle() || curVideoTitle
	if (on("intros")) {
		// the intro of a first episode is left alone
		if (getCurrentEpisodeNumber(curVideoTitle) != 1) Netflix_Click('[data-uia="player-skip-intro"]', "Intro skipped")
		Netflix_Click('[data-uia="player-skip-recap"]', "Recap skipped") ||
			Netflix_Click('[data-uia="player-skip-preplay"]', "Recap skipped")
	}
	if (on("credits")) Netflix_Click('[data-uia="next-episode-seamless-button-draining"]', "Credits skipped")
	if (on("stillWatching")) Netflix_Click('[data-uia="interrupt-autoplay-continue"]', "Still watching answered")
}

function getTitle() {
	// Netflix renders the current title/episode info in the control bar.
	// Example (DE): <div data-uia="video-title"><h4>Show</h4><span>Flg. 1</span><span>Episode name</span></div>
	// Example (EN): "S2:E1" or "Episode 1". We avoid language-specific keywords and just take the last number.
	const container = document.querySelector('[data-uia="video-title"]')
	if (!container) return ""
	return Array.from(container.querySelectorAll("span"))
		.map((s) => (s.textContent ?? "").trim())
		.join(" ")
}

function Netflix_Click(selector: string, name: string) {
	const button = document.querySelector(selector) as HTMLElement | null
	if (!button) return false
	console.log(name, button)
	button.click()
	return true
}

function parseNetflixAdTime(adTimeText: string | null | undefined) {
	if (!adTimeText) return 0
	let adTime: number
	if (adTimeText.includes(":")) {
		adTime =
			Number.parseInt(/:\d+/.exec(adTimeText)?.[0].substring(1) ?? "") +
			Number.parseInt(/\d+/.exec(adTimeText)?.[0] ?? "") * 60
	} else adTime = Number.parseInt(adTimeText)
	if (Number.isNaN(adTime)) return 0
	return adTime
}

function resetLastAdTimeText(time = 1000) {
	// clicking too fast crashes or slows down the website
	setTimeout(() => {
		lastAdTimeText = 0
	}, time)
}

function endAd(video: HTMLVideoElement) {
	video.muted = mutedBeforeAd
	video.playbackRate = rateBeforeAd
	adActive = false
}

function Netflix_SkipAds() {
	const video = document.querySelector("video")
	if (!on("ads")) {
		if (video && adActive) endAd(video)
		return
	}
	// .default-ltr-cache-mmvz9h or ltr-mmvz9h
	const adLength = parseNetflixAdTime(document.querySelector('span[class*="mmvz9h"]')?.textContent)
	if (video && (adLength || adActive)) {
		if (video.paused) video.play()
		if (adLength > 2) {
			if (!adActive) {
				console.log("Ad skipped, length:", adLength, "s")
				adActive = true
				rateBeforeAd = video.playbackRate
				mutedBeforeAd = video.muted
			}
			if (video.playbackRate != AD_PLAYBACK_RATE) {
				video.muted = true
				video.playbackRate = AD_PLAYBACK_RATE
			}
		}
		// the last seconds play at normal speed, so the show starts cleanly
		else endAd(video)
	}

	// ad shown while the video is paused
	const div = document.querySelector('div[data-uia="pause-ad-title-display"]')
	const button = document.querySelector('button[data-uia="pause-ad-expand-button"]') as HTMLElement | null
	if (
		button &&
		div?.checkVisibility({ opacityProperty: true }) &&
		(!video || (video.paused && lastAdTimeText != video.currentTime / 10))
	) {
		if (video) lastAdTimeText = video.currentTime / 10
		resetLastAdTimeText()
		button.click()
		console.log("Pause ad removed", button)
		setTimeout(() => {
			// not always a video is showing on next episode apparently
			const v = video || document.querySelector("video")
			v?.pause()
		}, 100)
	}
}

startNetflix()
