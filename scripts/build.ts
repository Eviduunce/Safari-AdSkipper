// Builds the Safari web extension into dist/, which the Xcode project in
// safari-app/ bundles into the app.
//
// Every script is bundled into one classic script (no ES modules): Safari's
// support for modules in content scripts is unreliable.
import * as fs from "node:fs"
import * as path from "node:path"
import { fileURLToPath } from "node:url"
import { build } from "esbuild"
import packageJson from "../package.json" with { type: "json" }

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..")
const src = path.join(root, "src")
const dist = path.join(root, "dist")

fs.rmSync(dist, { recursive: true, force: true })
fs.mkdirSync(dist)

const manifest = JSON.parse(fs.readFileSync(path.join(src, "manifest.json"), "utf-8"))
manifest.version = packageJson.version

// every content script in the manifest is built from src/content-script/<name>.ts
const contentScripts: string[] = manifest.content_scripts.flatMap((entry: { js: string[] }) => entry.js)
await build({
	entryPoints: [
		...contentScripts.map((file) => path.join(src, "content-script", file.replace(/\.js$/, ".ts"))),
		path.join(src, "popup/popup.ts"),
	],
	outdir: dist,
	entryNames: "[name]",
	bundle: true,
	format: "iife",
	target: "safari16",
	logLevel: "warning",
})

fs.writeFileSync(path.join(dist, "manifest.json"), JSON.stringify(manifest, null, "\t"))
fs.copyFileSync(path.join(src, "popup/popup.html"), path.join(dist, "popup.html"))
fs.copyFileSync(path.join(src, "popup/popup.css"), path.join(dist, "popup.css"))
fs.cpSync(path.join(src, "icons"), path.join(dist, "icons"), { recursive: true })
console.log(`Extension ${manifest.version} built in dist/`)

// The Xcode project lists each top-level entry of dist/ (the icons folder is
// copied whole). A new entry must be added there too, or the app leaves it out.
const project = fs.readFileSync(path.join(root, "safari-app/AdSkipper/AdSkipper.xcodeproj/project.pbxproj"), "utf-8")
const missing = fs
	.readdirSync(dist)
	.filter(
		(name) => !name.startsWith(".") && !project.includes(`path = ${/^[\w./]+$/.test(name) ? name : `"${name}"`};`),
	)
if (missing.length > 0) {
	throw new Error(
		`Add these files from dist/ to the "AdSkipper Extension" target's resources in Xcode: ${missing.join(", ")}`,
	)
}
