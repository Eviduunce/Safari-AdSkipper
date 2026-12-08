import {
	FEATURES,
	SERVICES,
	SERVICE_NAMES,
	STORAGE_KEY,
	mergeSettings,
	type Feature,
	type Settings,
} from "@/shared/settings"

const FEATURE_TEXT: Record<Feature, { label: string; hint: string }> = {
	ads: { label: "Ads", hint: "Skips or speeds up ad breaks" },
	intros: { label: "Intros & recaps", hint: "Episode 1 usually keeps its intro" },
	credits: { label: "Credits", hint: "Plays the next episode right away" },
	stillWatching: { label: "“Are you still watching?”", hint: "Netflix" },
}

let settings: Settings

const enabledInput = document.querySelector<HTMLInputElement>("#enabled")!
const statusText = document.querySelector<HTMLElement>("#status")!
const featureInputs = new Map<Feature, HTMLInputElement>()
const serviceButtons = new Map<(typeof SERVICES)[number], HTMLButtonElement>()

function save() {
	void browser.storage.local.set({ [STORAGE_KEY]: settings })
	render()
}

function buildFeatureRows() {
	const container = document.querySelector("#features")!
	for (const feature of FEATURES) {
		const row = document.createElement("label")
		row.className = "row"

		const text = document.createElement("span")
		text.className = "text"
		text.textContent = FEATURE_TEXT[feature].label
		const hint = document.createElement("span")
		hint.className = "hint"
		hint.textContent = FEATURE_TEXT[feature].hint
		text.append(hint)

		const toggle = document.createElement("span")
		toggle.className = "switch"
		const input = document.createElement("input")
		input.type = "checkbox"
		input.addEventListener("change", () => {
			settings.features[feature] = input.checked
			save()
		})
		toggle.append(input, document.createElement("span"))

		row.append(text, toggle)
		container.append(row)
		featureInputs.set(feature, input)
	}
}

function buildServiceButtons() {
	const container = document.querySelector("#services")!
	for (const service of SERVICES) {
		const button = document.createElement("button")
		button.type = "button"
		button.className = "service"
		button.textContent = SERVICE_NAMES[service]
		button.addEventListener("click", () => {
			settings.services[service] = !settings.services[service]
			save()
		})
		container.append(button)
		serviceButtons.set(service, button)
	}
}

function render() {
	enabledInput.checked = settings.enabled
	document.body.classList.toggle("paused", !settings.enabled)
	for (const [feature, input] of featureInputs) input.checked = settings.features[feature]
	for (const [service, button] of serviceButtons) {
		button.setAttribute("aria-pressed", String(settings.services[service]))
	}

	const activeServices = SERVICES.filter((service) => settings.services[service]).length
	if (!settings.enabled) statusText.textContent = "Paused"
	else if (activeServices === SERVICES.length) statusText.textContent = "Active on all services"
	else if (activeServices === 0) statusText.textContent = "No service selected"
	else statusText.textContent = `Active on ${activeServices} of ${SERVICES.length} services`
}

async function init() {
	buildFeatureRows()
	buildServiceButtons()
	enabledInput.addEventListener("change", () => {
		settings.enabled = enabledInput.checked
		save()
	})
	document.querySelector("#version")!.textContent = `Version ${browser.runtime.getManifest().version}`

	const result = await browser.storage.local.get(STORAGE_KEY)
	settings = mergeSettings(result[STORAGE_KEY])
	render()
}

void init()
