const dotenv = require("dotenv");
const path = require("path");
const AppError = require("../AppError");
dotenv.config({
  path: path.resolve(__dirname, "../../config.env"),
});

const Session = require("./Session");
const GPU = require("./components/GPU");
const RAM = require("./components/RAM");
const Storage = require("./components/Storage");
const PSU = require("./components/PSU");
const Processor = require("./components/Processor");
const MotherBoard = require("./components/MotherBoard");
const Cooler = require("./components/Cooler");
const Cabinet = require("./components/Cabinet");
class DigiBuggy {
  #session = new Session(
    process.env.EMAIL,
    process.env.PASSWORD,
    process.env.BASE_URL,
  );
  gpu = new GPU(this.#session);
  ram = new RAM(this.#session);
  storage = new Storage(this.#session);
  psu = new PSU(this.#session);
  processor = new Processor(this.#session);
  motherboard = new MotherBoard(this.#session);
  cooler = new Cooler(this.#session);
  cabinet = new Cabinet(this.#session);
  async doLogin() {
    return await this.#session.connect();
  }
  async createComp(category, body = {}) {
    switch (category) {
      case "graphics_cards":
        return await this.gpu.create(body);
      case "ram-modules":
        return await this.ram.create(body);
      case "storage_devices":
        return await this.storage.create(body);
      case "power_supply_units":
        return await this.psu.create(body);
      case "processors":
        return await this.processor.create(body);
      case "motherboards":
        return await this.motherboard.create(body);
      case "cooling_systems":
        return await this.cooler.create(body);
      case "cabinates":
        return await this.cabinet.create(body);
      default:
        throw new AppError("Unsupported Category", 400);
    }
  }
  async outOfStock(category, unique_id) {
    switch (category) {
      case "graphics_cards":
        return await this.gpu.stock(unique_id);
      case "ram-modules":
        return await this.ram.stock(unique_id);
      case "storage_devices":
        return await this.storage.stock(unique_id);
      case "power_supply_units":
        return await this.psu.stock(unique_id);
      case "processors":
        return await this.processor.stock(unique_id);
      case "motherboards":
        return await this.motherboard.stock(unique_id);
      case "cooling_systems":
        return await this.cooler.stock(unique_id);
      case "cabinates":
        return await this.cabinet.stock(unique_id);
      default:
        throw new AppError("Unsupported Category", 400);
    }
  }
  async editComp(category, body = {}) {
    switch (category) {
      case "graphics_cards":
        return await this.gpu.edit(body);
      case "ram-modules":
        return await this.ram.edit(body);
      case "storage_devices":
        return await this.storage.edit(body);
      case "power_supply_units":
        return await this.psu.edit(body);
      case "processors":
        return await this.processor.edit(body);
      case "motherboards":
        return await this.motherboard.edit(body);
      case "cooling_systems":
        return await this.cooler.edit(body);
      case "cabinates":
        return await this.cabinet.edit(body);
      default:
        throw new AppError("Unsupported Category", 400);
    }
  }
  async deleteComp(category, unique_id) {
    switch (category) {
      case "graphics_cards":
        //this will delete the comp
        return await this.gpu.delete(unique_id);
      case "ram-modules":
        return await this.ram.delete(unique_id);
      case "storage_devices":
        return await this.storage.delete(unique_id);
      case "power_supply_units":
        return await this.psu.delete(unique_id);
      case "processors":
        return await this.processor.delete(unique_id);
      case "motherboards":
        return await this.motherboard.delete(unique_id);
      case "cooling_systems":
        return await this.cooler.delete(unique_id);
      case "cabinates":
        return await this.cabinet.delete(unique_id);
      default:
        throw new AppError("Unsupported Category", 400);
    }
  }
  async createPage(category, unique_id) {
    switch (category) {
      case "graphics_cards":
        return await this.gpu.page(unique_id);
      case "ram-modules":
        return await this.ram.page(unique_id);
      case "storage_devices":
        return await this.storage.page(unique_id);
      case "power_supply_units":
        return await this.psu.page(unique_id);
      case "processors":
        return await this.processor.page(unique_id);
      case "motherboards":
        return await this.motherboard.page(unique_id);
      case "cooling_systems":
        return await this.cooler.page(unique_id);
      case "cabinates":
        return await this.cabinet.page(unique_id);
      default:
        throw new AppError("Unsupported Category", 400);
    }
  }
  async priceUpdateComp(category, unique_id, mrp_price, sale_price) {
    switch (category) {
      case "graphics_cards":
        return await this.gpu.price(unique_id, mrp_price, sale_price);
      case "ram-modules":
        return await this.ram.price(unique_id, mrp_price, sale_price);
      case "storage_devices":
        return await this.storage.price(unique_id, mrp_price, sale_price);
      case "power_supply_units":
        return await this.psu.price(unique_id, mrp_price, sale_price);
      case "processors":
        return await this.processor.price(unique_id, mrp_price, sale_price);
      case "motherboards":
        return await this.motherboard.price(unique_id, mrp_price, sale_price);
      case "cooling_systems":
        return await this.cooler.price(unique_id, mrp_price, sale_price);
      case "cabinates":
        return await this.cabinet.price(unique_id, mrp_price, sale_price);
      default:
        throw new AppError("Unsupported Category", 400);
    }
  }
}

module.exports = new DigiBuggy();
