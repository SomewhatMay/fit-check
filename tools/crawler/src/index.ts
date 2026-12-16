import puppeteer from "puppeteer";
import { runCrawlers } from "./crawler-runner.js";

console.log("Starting backend...");

(async () => {
	console.log("Starting async...");
	const ua =
		"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/69.0.3497.100 Safari/537.36";
	const browser = await puppeteer.launch();
	const page = await browser.newPage();
	page.setUserAgent(ua);

	console.log("Page and browser created!");

	await runCrawlers(page);

	await browser.close();
})();
