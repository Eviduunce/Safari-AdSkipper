import type { Feature } from "@/shared/settings"
import { observerConfig, startService } from "./common"

let on: (feature: Feature) => boolean = () => false
let lastAdTimeText = 0

async function startParamount() {
	on = await startService("paramount")
	new MutationObserver(Paramount).observe(document, observerConfig)
}

function resetLastAdTimeText(time = 1000) {
	// clicking too fast crashes or slows down the website
	setTimeout(() => {
		lastAdTimeText = 0
	}, time)
}

function Paramount() {
	const video = document.querySelector("video") as HTMLVideoElement
	if (on("intros")) Paramount_Intro(video)
	if (on("credits")) Paramount_Credits()
	if (on("ads") && video) Paramount_SkipAd(video)
}

let lastIntroTime = -1
function resetLastIntroTime() {
	setTimeout(() => {
		lastIntroTime = -1
	}, 5000)
}

function Paramount_Intro(video: HTMLVideoElement) {
	const button = document.querySelector("button.skip-button") as HTMLElement
	if (button && button.getAttribute("disabled") !== "") {
		const timeCheck = Math.floor(video?.currentTime ?? 0)
		if (typeof timeCheck === "number" && lastIntroTime != timeCheck) {
			lastIntroTime = timeCheck
			resetLastIntroTime()
			button.click()
			console.log("Intro skipped", button)
		}
	}
}

let lastCreditText = ""
function resetLastCreditText(time = 1000) {
	setTimeout(() => {
		lastCreditText = ""
	}, time)
}

function Paramount_Credits() {
	const div = document.querySelector('div[class*="end-card-panel-"]') as HTMLElement
	if (div) {
		const button = div.querySelector("button.play-button") as HTMLElement
		// only skipping to next episode not an entirely new series
		const newEpNumber = div.querySelector("h2.sub-title") as HTMLElement
		const title = newEpNumber?.getAttribute("title") ?? ""
		if (lastCreditText != title && button) {
			lastCreditText = title
			resetLastCreditText()
			button.click()
			console.log("Credits skipped", button)
		}
	}
}

function Paramount_SkipAd(video: HTMLVideoElement) {
	const adTime = Number.parseInt(document.querySelector("div.ad-info-manager-circular-loader-copy")?.textContent ?? "0")
	if (adTime > 0 && !lastAdTimeText) {
		lastAdTimeText = adTime
		resetLastAdTimeText(3000)
		video.currentTime += adTime
		const adOverlay = document.querySelector("div.ad-click-overlay") as HTMLElement
		if (adOverlay) {
			adOverlay.remove()
			video.onclick = function () {
				if (video.paused) video.play()
				else video.pause()
			}
		}
		console.log("Ad skipped, length:", adTime, "s")
	}
}

startParamount()
