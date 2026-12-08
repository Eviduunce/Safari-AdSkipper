// Builds the Safari web extension into dist/ and updates the file list of the
// Xcode project, which bundles dist/ into the app.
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

// The Xcode project lists each top-level entry of dist/ (folders such as icons
// are copied whole). Rewrite that list to match the build.
const projectFile = path.join(root, "safari-app/AdSkipper/AdSkipper.xcodeproj/project.xcproj")
const prefix = "../../../dist/"
const lines = fs.readFileSync(projectFile, "utf-8").split("\n")
const kept = lines.filter((line) => !line.includes(`"path": "${prefix}`))
const group = kept.findIndex((line) => line.includes(`"path": "<PROJECT>/AdSkipper Extension"`))
const children = kept.findIndex((line, i) => i > group && line.includes(`"children": [`))
if (group === -1 || children === -1) throw new Error("Extension resources group not found in project.xcproj")

const indent = kept[children].match(/^\s*/)![0] + "  "
const entries = fs
	.readdirSync(dist)
	.filter((name) => !name.startsWith("."))
	.sort()
	.map((name) => `${indent}{ "path": "${prefix}${name}", "target-membership": [ "AdSkipper Extension/resources" ] },`)
kept.splice(children + 1, 0, ...entries)
const updated = kept.join("\n")
if (updated !== lines.join("\n")) {
	fs.writeFileSync(projectFile, updated)
	console.log("Xcode project file list updated")
}
