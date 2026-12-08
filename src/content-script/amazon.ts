import type { Feature } from "@/shared/settings"
import { getCurrentEpisodeNumber, observerConfig, parseAdTime, startService } from "./common"

let on: (feature: Feature) => boolean = () => false
let lastAdTimeText: number | string = 0

const initialUrl = globalThis.location.href
const hostname = globalThis.location.hostname
const title = document.title
// the script also runs on amazon.* shop pages: only act on Prime Video
const isPrimeVideo = /amazon|primevideo/i.test(hostname) && (/video/i.test(title) || /video/i.test(initialUrl))

const AmazonVideoClass = ".dv-player-fullscreen video"

if (isPrimeVideo) startAmazon()

async function startAmazon() {
	on = await startService("prime")
	new MutationObserver(Amazon).observe(document, observerConfig)
	Amazon_selfAdTimeout()
	// wait a second: the ad is not loaded yet and skipping right away crashes the video
	setTimeout(Amazon_FreeveeTimeout, 1000)
}

function Amazon() {
	const video = document.querySelector(AmazonVideoClass) as HTMLVideoElement
	if (on("intros")) Amazon_Intro(video)
	if (on("credits")) Amazon_Credits()
}

let lastIntroTime = -1
function resetLastIntroTime() {
	setTimeout(() => {
		lastIntroTime = -1
	}, 5000)
}

function Amazon_Intro(video: HTMLVideoElement) {
	if (
		!reverseButtonClicked &&
		lastIntroTime === -1 &&
		getCurrentEpisodeNumber(document.querySelector('[data-testid="dp-atf-play-button"]')?.textContent) != 1
	) {
		// skips intro and recap
		// Supernatural S2 E3
		let button = document.querySelector("[class*=skipelement]") as HTMLButtonElement | undefined
		// Fallback match with textContent for other languages
		if (!button) {
			button = Array.from(document.querySelectorAll("button")).find((button) => {
				const buttonText = button.textContent?.replace(/\s+/g, " ").trim().toLowerCase() ?? ""
				// langs covered by catchall intro:
				// buttonText === "skip intro" || // english
				// buttonText === "passer l'intro" || // français
				// buttonText === "salta intro" || // italiano
				// buttonText === "omitir introducción" || // español
				// buttonText === "avançar introdução" || // português
				// buttonText === "intro overslaan" || // nederlands

				return (
					buttonText === "vorspann überspringen" || // deutsch
					buttonText === "pular abertura" || // português brasil
					buttonText === "イントロをスキップ" || // 日本語
					buttonText === "pomiń wstęp" || // polski
					buttonText === "소개 건너뛰기" || // 한국어
					buttonText === "jeneriği atla" || // Türkçe
					buttonText === "laktawan ang intro" || // Wikang Filipino
					buttonText.includes("intro")
				)
			}) as HTMLButtonElement | undefined
		}

		if (button?.checkVisibility() && !document.querySelector("[class*=nextupcard-button]")) {
			const time = Math.floor(video?.currentTime ?? 0)
			lastIntroTime = time
			resetLastIntroTime()
			button.click()
			console.log("Intro skipped", button)
			//delay where the video is loaded
			setTimeout(function () {
				AmazonGobackbutton(video, button?.parentElement?.parentElement?.parentElement, time, video.currentTime)
			}, 50)
		}
	}
}

let reverseButtonClicked = false
// offers to go back for a few seconds after an intro was skipped
function AmazonGobackbutton(
	video: HTMLVideoElement,
	position: HTMLElement | null | undefined,
	startTime: number,
	endTime: number,
) {
	if (position) {
		const button = document.createElement("button")
		button.style.cssText = "padding: 0px 22px; line-height: normal; min-width: 0px; z-index: 999; pointer-events: all;"
		button.setAttribute(
			"class",
			"fqye4e3 f1ly7q5u fk9c3ap fz9ydgy f1xrlb00 f1hy0e6n fgbpje3 f1uteees f1h2a8xb  f1cg7427 fiqc9rt fg426ew f1ekwadg",
		)
		button.dataset.uia = "reverse-button"
		button.textContent = "Rewind?"
		position?.appendChild(button)
		const buttonTimeout = setTimeout(() => {
			button?.remove()
		}, 5000)
		function goBack() {
			reverseButtonClicked = true
			video.currentTime = startTime
			button?.remove()
			clearTimeout(buttonTimeout)
			const waitTime = endTime - startTime + 2
			setTimeout(function () {
				reverseButtonClicked = false
			}, waitTime * 1000)
		}
		button.addEventListener("click", goBack)
	}
}

function Amazon_Credits() {
	const button = document.querySelector("[class*=nextupcard-button]") as HTMLElement | undefined
	if (button) {
		// only skipping to next episode not an entirely new series
		const newEpNumber = document.querySelector("[class*=nextupcard-episode]") as HTMLElement
		if (
			// is series
			newEpNumber?.textContent &&
			// not different show.
			!/(?<!\S)1(?!\S)/.exec(newEpNumber.textContent) &&
			lastAdTimeText != newEpNumber.textContent
		) {
			lastAdTimeText = newEpNumber.textContent ?? ""
			resetLastAdTimeText()
			button.click()
			console.log("Credits skipped", button)
		}
	}
}

function Amazon_FreeveeTimeout() {
	setInterval(function () {
		if (!on("ads")) return
		const video = document.querySelector(AmazonVideoClass) as HTMLVideoElement
		if (video && !video.paused && video.currentTime > 0) skipAd(video)
	}, 100)
}

function skipAd(video: HTMLVideoElement) {
	// Series grimm
	// there area multiple adtime texts, the dv-player-fullscreen is the correct one
	const adTimeText = document.querySelector(".dv-player-fullscreen .atvwebplayersdk-ad-timer-remaining-time")
	if (adTimeText?.checkVisibility()) {
		let adTime
		adTime = parseAdTime(adTimeText?.childNodes?.[0]?.textContent)
		if (!adTime) adTime = parseAdTime(adTimeText?.childNodes?.[1]?.textContent)
		// !document.querySelector(".fu4rd6c.f1cw2swo") so it doesn't try to skip when the self ad is playing
		if (!document.querySelector(".fu4rd6c.f1cw2swo") && typeof adTime == "number" && adTime > 1 && !lastAdTimeText) {
			lastAdTimeText = adTime
			// biggest skiptime before crashing on amazon.com, can be little higher than 90 but 90 to be safe
			const bigTime = 90
			resetLastAdTimeText(adTime > bigTime ? 3000 : 1000)
			const skipTime = adTime > bigTime ? bigTime : adTime - 1
			video.currentTime += skipTime
			console.log("Ad skipped, length:", skipTime, "s")
		}
	}
}

function resetLastAdTimeText(time = 1000) {
	// clicking too fast crashes or slows down the website
	setTimeout(() => {
		lastAdTimeText = 0
	}, time)
}

// Prime Video's ads for its own shows have a skip button
function Amazon_selfAdTimeout() {
	setInterval(function () {
		const video = document.querySelector(AmazonVideoClass) as HTMLVideoElement
		if (video) {
			video.onplay = function () {
				if (!on("ads")) return
				const dvWebPlayer = document.querySelector("#dv-web-player")
				if (dvWebPlayer && getComputedStyle(dvWebPlayer).display != "none") {
					const button = document.querySelector(".fu4rd6c.f1cw2swo") as HTMLElement
					if (button) {
						// wait for 100ms before skipping to make sure the button is not pressed too fast, or there will be infinite loading
						setTimeout(() => {
							button.click()
							console.log("Self ad skipped", button)
						}, 150)
					}
				}
			}
		}
	}, 100)
}
