import type { Feature } from "@/shared/settings"
import { observerConfig, startService } from "./common"

let on: (feature: Feature) => boolean = () => false

async function startCrunchyroll() {
	on = await startService("crunchyroll")
	new MutationObserver(Crunchyroll).observe(document, observerConfig)
}

function Crunchyroll() {
	const video = document.querySelector("video")
	if (!video) return
	Crunchyroll_Intro_Outro(video, video.currentTime)
}

// Crunchyroll shows the same skip button for previews after the credits:
// those are left alone.
function shouldBlockPreviewSkip(ariaLabel: string | null | undefined): boolean {
	return ariaLabel?.toLowerCase().includes("preview") ?? false
}

let skipped = false
let reverseButtonClicked = false
let reverseButtonStartTime: number
let reverseButtonEndTime: number
function Crunchyroll_Intro_Outro(video: HTMLVideoElement, time: number) {
	// If skips at second 0 it cancels previous watch time
	if (video.paused || video.currentTime <= 2) return
	// check if intro or outro
	const isOutro = time > video.duration / 2
	if (!on("intros") && !isOutro) return
	if (!on("credits") && isOutro) return
	if (!reverseButtonClicked) {
		const button = document.querySelector('button:has(svg[data-testid="skip-intro-icon"])') as HTMLElement
		const ariaLabel = button?.getAttribute("aria-label")
		if (
			button &&
			button.checkVisibility({ opacityProperty: true }) &&
			!skipped &&
			!ariaLabel?.toLowerCase()?.includes("recap")
		) {
			skipped = true
			if (shouldBlockPreviewSkip(ariaLabel)) {
				console.log("After-credits preview left alone", button)
			} else {
				button.click()
				console.log(isOutro ? "Outro skipped" : "Intro skipped", button)
				setTimeout(function () {
					CrunchyrollGobackbutton(time, video?.currentTime)
				}, 600)
			}
			setTimeout(function () {
				skipped = false
			}, 2000)
		}
	} else if (!document.querySelector(".reverse-button")) {
		addButton(reverseButtonStartTime, reverseButtonEndTime)
	}
}

// offers to go back for a few seconds after a skip
function addButton(startTime: number, endTime: number) {
	if (reverseButtonClicked) return
	const button = document.createElement("div")
	button.setAttribute(
		"class",
		"reverse-button kat:inline-flex kat:items-center kat:justify-center kat:rounded-full kat:border kat:border-solid kat:ps-24 kat:pe-24 kat:pt-12 kat:pb-12 kat:text-sm kat:font-semibold kat:leading-none kat:transition-colors kat:duration-200 kat:outline-none kat:cursor-pointer kat:disabled:cursor-not-allowed kat:bg-neutral-50 kat:border-transparent kat:text-neutral-900 kat:hover:bg-neutral-200 kat:active:bg-neutral-300 kat:focus-visible:ring-4 kat:focus-visible:ring-taupe-600 kat:disabled:bg-neutral-600 kat:disabled:text-neutral-400 kat:z-1001 kat:gap-4 kat:min-w-161 kat:h-44 kat:shadow-lg kat:self-end kat:mr-40 kat:pointer-events-auto",
	)
	button.textContent = "Rewind?"

	const buttonTimeout = setTimeout(() => {
		button.remove()
	}, 5000)
	button.onclick = function () {
		reverseButtonClicked = true
		const reverseButton = document.querySelector('[data-testid="jump-backward-button"]') as HTMLElement
		// each click rewinds 10 seconds, so click multiple times if the skipped time is more than 10 seconds
		const clicksNeeded = Math.ceil((endTime - startTime) / 10)
		for (let i = 0; i < clicksNeeded; i++) {
			reverseButton?.click()
		}
		button.remove()
		clearTimeout(buttonTimeout)
		const waitTime = endTime - startTime + 2
		setTimeout(function () {
			reverseButtonClicked = false
		}, waitTime * 1000)
	}
	const position = document
		.querySelector('[data-testid="player-controls-root"]')
		?.querySelector('[data-testid="bottom-controls-autohide"]') as HTMLElement
	if (position) {
		position.before(button)
	}
}

function CrunchyrollGobackbutton(startTime: number, endTime: number) {
	reverseButtonStartTime = startTime
	reverseButtonEndTime = endTime
	addButton(startTime, endTime)
}

startCrunchyroll()
