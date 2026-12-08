import type { Feature } from "@/shared/settings"
import { getCurrentEpisodeNumber, observerConfig, startService } from "./common"

let on: (feature: Feature) => boolean = () => false
let lastAdTimeText = 0

async function startHBO() {
	on = await startService("max")
	new MutationObserver(HBO).observe(document, observerConfig)
}

function HBO() {
	const video = document.querySelector("video") as HTMLVideoElement
	const time = video?.currentTime
	if (on("intros")) HBO_Intro()
	if (on("credits")) HBO_Credits(time)
}

function HBO_Intro() {
	if (getCurrentEpisodeNumber(document.querySelector('[data-testid="player-ux-season-episode"]')?.textContent) == 1)
		return
	const button = document.querySelector('button[class*="SkipButton-"]') as HTMLElement
	if (button?.checkVisibility({ visibilityProperty: true })) {
		button.click()
		console.log("Intro skipped", button)
	}
}

function HBO_Credits(time: number) {
	const button = document.querySelector('button[class*="UpNextButton-"]') as HTMLElement
	if (button && lastAdTimeText < time - 1) {
		lastAdTimeText = time
		button.click()
		console.log("Credits skipped", button)
	}
}

startHBO()
