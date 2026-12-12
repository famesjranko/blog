import { mkdir, mkdtemp, readdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { copySiteAssets } from "./assets.js";

describe("copySiteAssets", () => {
	registerAssetTests();
});

function registerAssetTests(): void {
	registerMissingStylesheetTest();
	registerEssayStylesheetTest();
	registerDeclarationExclusionTest();
}

function registerMissingStylesheetTest(): void {
	it("fails when a required stylesheet is missing", async () => {
		const root = await mkdtemp(path.join(tmpdir(), "blog-assets-"));
		const outDir = path.join(root, "dist");
		await mkdir(path.join(root, "static"));
		await mkdir(path.join(root, "styles"));
		await writeFile(path.join(root, "styles/main.css"), "body {}\n");
		await writeFile(path.join(root, "styles/prose.css"), ".prose {}\n");
		await writeFile(path.join(root, "styles/figures.css"), "figure {}\n");
		await writeFile(path.join(root, "styles/essay.css"), ".essay {}\n");
		await writeFile(
			path.join(root, "styles/essay-patterns.css"),
			".essay {}\n",
		);
		await writeFile(
			path.join(root, "styles/essay-discussion.css"),
			".essay {}\n",
		);
		await writeFile(path.join(root, "styles/project.css"), ".project {}\n");
		await writeFile(path.join(root, "styles/diagrams.css"), ".diagram {}\n");
		await writeFile(
			path.join(root, "styles/infrastructure-diagrams.css"),
			".diagram-infra {}\n",
		);
		await writeFile(
			path.join(root, "styles/terminal-diagram.css"),
			".diagram-terminal {}\n",
		);
		await writeFile(path.join(root, "styles/lightbox.css"), ".lightbox {}\n");

		await expect(copySiteAssets(root, outDir)).rejects.toThrow(/hero\.css/);
	});
}

function registerEssayStylesheetTest(): void {
	it("copies every essay stylesheet", async () => {
		const root = await mkdtemp(path.join(tmpdir(), "blog-assets-"));
		const outDir = path.join(root, "dist");
		await mkdir(path.join(root, "static"));
		await mkdir(path.join(root, "styles"));
		for (const style of [
			"main.css",
			"prose.css",
			"figures.css",
			"essay.css",
			"essay-patterns.css",
			"essay-discussion.css",
			"project.css",
			"diagrams.css",
			"infrastructure-diagrams.css",
			"terminal-diagram.css",
			"lightbox.css",
			"hero.css",
			"home.css",
			"header.css",
			"notes.css",
			"fonts.css",
		]) {
			await writeFile(path.join(root, "styles", style), "body {}\n");
		}

		await copySiteAssets(root, outDir);

		expect(await readdir(path.join(outDir, "css"))).toEqual(
			expect.arrayContaining([
				"essay.css",
				"essay-patterns.css",
				"essay-discussion.css",
				"infrastructure-diagrams.css",
				"lightbox.css",
			]),
		);
	});
}

function registerDeclarationExclusionTest(): void {
	it("copies static files except TypeScript declarations", async () => {
		const root = await mkdtemp(path.join(tmpdir(), "blog-assets-"));
		const outDir = path.join(root, "dist");
		await mkdir(path.join(root, "static/js"), { recursive: true });
		await mkdir(path.join(root, "styles"));
		for (const style of [
			"main.css",
			"prose.css",
			"figures.css",
			"essay.css",
			"essay-patterns.css",
			"essay-discussion.css",
			"project.css",
			"diagrams.css",
			"infrastructure-diagrams.css",
			"terminal-diagram.css",
			"lightbox.css",
			"hero.css",
			"home.css",
			"header.css",
			"notes.css",
			"fonts.css",
		]) {
			await writeFile(path.join(root, "styles", style), "body {}\n");
		}
		await writeFile(path.join(root, "static/js/app.js"), "export {};\n");
		await writeFile(path.join(root, "static/js/app.d.ts"), "export {};\n");
		await writeFile(path.join(root, "static/js/notes.ts"), "export {};\n");

		await copySiteAssets(root, outDir);

		expect((await readdir(path.join(outDir, "js"))).sort()).toEqual([
			"app.js",
			"notes.ts",
		]);
	});
}
