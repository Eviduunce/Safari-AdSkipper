import type { Feature } from "@/shared/settings"
import { getCurrentEpisodeNumber, observerConfig, parseAdTime, startService } from "./common"

let on: (feature: Feature) => boolean = () => false

const hostname = globalThis.location.hostname
const isDisney = /disneyplus|starplus/i.test(hostname)
const isStarPlus = /starplus/i.test(hostname)

let lastAdTimeText: number | string = 0

async function startDisney() {
	on = await startService("disney")
	new MutationObserver(Disney).observe(document, observerConfig)
	setInterval(function () {
		const video = Array.from(document.querySelectorAll("video")).find((v) => v.checkVisibility()) as HTMLVideoElement
		if (on("ads")) Disney_skipAd(video)
	}, 300)
}

function resetLastAdTimeText(time = 1000) {
	// clicking too fast crashes or slows down the website
	setTimeout(() => {
		lastAdTimeText = 0
	}, time)
}

function Disney() {
	// first ad not first video
	const video = Array.from(document.querySelectorAll("video")).find((v) => v.checkVisibility()) as HTMLVideoElement
	const time = video?.currentTime
	if (on("intros")) Disney_Intro()
	Disney_skipCredits(time)
}

function Disney_skipAd(video: HTMLVideoElement) {
	if (video && !video.paused) {
		const adTimeText = document
			.querySelector("ad-badge-overlay")
			?.shadowRoot?.querySelector(".ad-badge-overlay__content--time-display")
		if (adTimeText) {
			const adTime = parseAdTime(adTimeText?.textContent)
			if (adTime && adTime >= 1 && lastAdTimeText != video.currentTime) {
				if (lastAdTimeText == 0) console.log("Ad skipped, length:", adTime, "s")
				lastAdTimeText = video.currentTime
				video.currentTime += adTime
			}
		} else lastAdTimeText = 0
		// remove the "video continues after the break" text after skipping an ad
		const continueText = document.querySelector("p.toast-notification__text[aria-hidden='true']")
		if (continueText?.checkVisibility()) continueText.remove()
	}
}

function Disney_Intro() {
	if (
		getCurrentEpisodeNumber(
			document
				.querySelector("main-app-controls-overlay")
				?.shadowRoot?.querySelector("title-bug")
				?.shadowRoot?.querySelector(".subtitle-field span")?.textContent,
		) == 1
	)
		return
	// intro star wars andor Season 1 episode 2
	// Recap Criminal Minds Season 1 Episode 2
	let button: HTMLElement | undefined
	if (isStarPlus) button = document.querySelector('[data-gv2elementkey="playNext"]') as HTMLElement
	else if (isDisney) {
		button = document
			.querySelector("skip-overlay")
			?.shadowRoot?.querySelector("skip-button")
			?.shadowRoot?.querySelector("button") as HTMLElement
	} else
		button = document
			.evaluate("//span[contains(., 'Skip Intro')]", document, null, XPathResult.ANY_TYPE, null)
			?.iterateNext()?.parentElement as HTMLElement
	if (button) {
		button.click()
		console.log("Intro/Recap skipped", button)
	}
}

function Disney_skipCredits(currentTime: number) {
	let button: HTMLElement
	if (isStarPlus) button = document.querySelector('[data-gv2elementkey="playNext"]') as HTMLElement
	else if (isDisney)
		button = document.querySelector("up-next-lite-v1")?.shadowRoot?.querySelector("button") as HTMLElement
	else
		button = document
			.evaluate("//span[contains(., 'Next Episode')]", document, null, XPathResult.ANY_TYPE, null)
			?.iterateNext()?.parentElement as HTMLElement
	if (button) {
		// time is to avoid clicking too fast
		const time = currentTime
		if (time && lastAdTimeText != time) {
			lastAdTimeText = time
			if (on("credits")) {
				button.click()
				console.log("Credits skipped", button)
				resetLastAdTimeText()
			}
		}
	}
}

startDisney()
