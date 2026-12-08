// Wires the scrapers together once, sharing one browser-impersonating client.
// To support a new site: write a SiteScraper subclass and register it here.
const HttpClient = require("./HttpClient");
const ScraperRegistry = require("./ScraperRegistry");
const MdComputersScraper = require("./MdComputersScraper");
const VishalScraper = require("./VishalScraper");

const http = new HttpClient({ browser: "chrome", timeout: 10_000 });

const registry = new ScraperRegistry()
  .register("mdcomputers", new MdComputersScraper(http))
  .register("vishalperipherals", new VishalScraper(http));

module.exports = registry;
