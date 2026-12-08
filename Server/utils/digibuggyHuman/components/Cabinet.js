const fs = require("fs");
const cheerio = require("cheerio");
const Component = require("../Componet");
const AppError = require("../../AppError");
class Cabinet extends Component {
  constructor(session) {
    super(session, "cabinates", "cabinate");
  }

  // DigiBuggy has no unique_id for cabinets, so we match by name.
  // Our unique_id for a cabinet is just its name (lowercased by componentModel).
  async findProduct(category, query) {
    const params = new URLSearchParams({
      draw: "1",
      start: "0",
      length: "20",
      "search[value]": query,
      "columns[2][data]": "name",
      "columns[2][name]": "name",
      "columns[2][searchable]": "true",
    });
    const resp = await this.httpClient.get(
      `${category}${this.listSuffix}?${params}`,
      {
        headers: {
          "X-Requested-With": "XMLHttpRequest",
          Accept: "application/json",
        },
      },
    );
    const norm = (v) =>
      cheerio
        .load(String(v ?? ""))
        .text()
        .trim()
        .toLowerCase();
    const item = resp.data.data.find((row) => norm(row.name) === norm(query));
    // put our unique_id on the row so deleteProduct / createIndividualProduct work
    return item ? { ...item, unique_id: query } : null;
  }

  // [360, 280] -> "360mm,280mm"
  toRadiatorString(radiator_support) {
    return []
      .concat(radiator_support ?? [])
      .map((s) => `${s}mm`)
      .join(",");
  }

  async create({
    name,
    brand_id,
    mrp_price,
    sale_price,
    radiator_support = [],
    imagePath = null,
  } = {}) {
    const requiredFields = {
      name,
      brand_id,
      mrp_price,
      sale_price,
    };

    const missingFields = Object.entries(requiredFields)
      .filter(([key, value]) => value == null || value === "")
      .map(([key]) => key);

    if (missingFields.length > 0) {
      throw new AppError(
        `Missing required Cabinet fields: ${missingFields.join(", ")}`,
        400,
      );
    }
    const { token, action } = await this.getForm(`${this.category}/create`);
    const body = this.createFormData(token);

    if (imagePath) {
      body.append("image", fs.createReadStream(imagePath));
    }

    body.append("name", name);
    body.append("radiator_support", this.toRadiatorString(radiator_support));
    body.append("mrp_price", String(mrp_price));
    body.append("sale_price", String(sale_price));
    body.append("brand_id", String(brand_id));

    const response = await this.submitForm(action, body);
    if (response.data.success !== true) {
      throw new AppError(
        response.data.message || "Cabinet creation failed",
        502,
      );
    }
  }

  async edit({
    name,
    brand_id,
    old_unique_id, // old name
    mrp_price,
    sale_price,
    radiator_support = [],
    imagePath = null,
  } = {}) {
    const requiredFields = {
      name,
      brand_id,
      old_unique_id,
      mrp_price,
      sale_price,
    };

    const missingFields = Object.entries(requiredFields)
      .filter(([key, value]) => value == null || value === "")
      .map(([key]) => key);

    if (missingFields.length) {
      throw new AppError(
        `Missing required Cabinet fields: ${missingFields.join(", ")}`,
        400,
      );
    }
    const { id } = await this.searchProduct(this.category, old_unique_id);
    const { token } = await this.getForm(`${this.category}/${id}/edit`);

    const body = this.createFormData(token);

    body.append("_method", "PUT");

    if (imagePath) {
      body.append("image", fs.createReadStream(imagePath));
    }

    body.append("name", name);
    body.append("radiator_support", this.toRadiatorString(radiator_support));
    body.append("mrp_price", String(mrp_price));
    body.append("sale_price", String(sale_price));
    body.append("brand_id", String(brand_id));

    const resp = await this.submitForm(`${this.category}/${id}`, body);
    if (!resp.data.includes("updated successfully.")) {
      throw new AppError("Something Went Wrong", 502);
    }
  }

  async stock(unique_id) {
    const product = await this.searchProduct(this.category, unique_id);
    await this.stockUpdate(product);
  }

  async delete(unique_id) {
    const product = await this.searchProduct(this.category, unique_id);
    await this.deleteProduct(product);
  }
  async page(unique_id) {
    const product = await this.searchProduct(this.category, unique_id);
    return await this.createIndividualProduct(this.category, product);
  }
  async price(unique_id, mrp_price, sale_price) {
    const product = await this.searchProduct(this.category, unique_id);
    return await this.productPriceUpdate(
      this.category,
      product,
      mrp_price,
      sale_price,
    );
  }
}
module.exports = Cabinet;
