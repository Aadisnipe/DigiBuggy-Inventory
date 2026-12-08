const Component = require("../Componet");
const AppError = require("../../AppError");
class RAM extends Component {
  constructor(session) {
    super(session, "ram-modules", "ram-modules", "/data");
  }

  async create({
    name,
    brand_id,
    unique_id,
    mrp_price,
    sale_price,
    type_id,
    capacity,
    speed,
    type,
    imagePath = null,
  } = {}) {
    const requiredFields = {
      name,
      brand_id,
      unique_id,
      mrp_price,
      sale_price,
      type_id,
      capacity,
      speed,
      type,
    };

    const missingFields = Object.entries(requiredFields)
      .filter(([key, value]) => value == null || value === "")
      .map(([key]) => key);

    if (missingFields.length > 0) {
      throw new AppError(
        `Missing required RAM fields: ${missingFields.join(", ")}`,
        400,
      );
    }
    const { token, action } = await this.getForm(`${this.category}/create`);
    const body = this.createFormData(token);

    if (imagePath) {
      body.append("image", fs.createReadStream(imagePath));
    }

    body.append("type", type);
    body.append("name", name);
    body.append("brand_id", String(brand_id));
    body.append("unique_id", unique_id);
    body.append("mrp_price", String(mrp_price));
    body.append("sale_price", String(sale_price));
    body.append("type_id", String(type_id));
    body.append("capacity", String(capacity));
    body.append("speed", String(speed));

    const response = await this.submitForm(action, body);
    if (response.data.success !== true) {
      throw new AppError(response.data.message || "RAM creation failed", 502);
    }
  }

  async edit({
    name,
    brand_id,
    old_unique_id,
    unique_id,
    mrp_price,
    sale_price,
    type_id,
    capacity,
    speed,
    type,
    imagePath = null,
  } = {}) {
    const requiredFields = {
      name,
      brand_id,
      old_unique_id,
      unique_id,
      mrp_price,
      sale_price,
      type_id,
      capacity,
      speed,
      type,
    };

    const missingFields = Object.entries(requiredFields)
      .filter(([key, value]) => value == null || value === "")
      .map(([key]) => key);

    if (missingFields.length) {
      throw new AppError(
        `Missing required RAM fields: ${missingFields.join(", ")}`,
        400,
      );
    }
    const { id } = await this.searchProduct(this.category, old_unique_id);
    const { token } = await this.getForm(
      `${this.category}/${id}/edit`,
      'form:has(input[name="name"])',
    );

    const body = this.createFormData(token);

    body.append("_method", "PUT");

    if (imagePath) {
      body.append("image", fs.createReadStream(imagePath));
    }

    body.append("type", type);
    body.append("name", name);
    body.append("brand_id", String(brand_id));
    body.append("unique_id", unique_id);
    body.append("mrp_price", String(mrp_price));
    body.append("sale_price", String(sale_price));
    body.append("type_id", String(type_id));
    body.append("capacity", String(capacity));
    body.append("speed", String(speed));

    const resp = await this.submitForm(`${this.category}/${id}`, body);
    if (!resp.data.includes("updated successfully.")) {
      throw new AppError("Something Went Wrong", 502);
    }
  }

  async stock(unique_id) {
    const product = await this.searchProduct("ram-modules", unique_id);
    await this.stockUpdate(product);
  }

  async delete(unique_id) {
    const product = await this.searchProduct("ram-modules", unique_id);
    await this.deleteProduct(product);
  }
  async page(unique_id) {
    const product = await this.searchProduct("ram-modules", unique_id);
    return await this.createIndividualProduct("ram-modules", product);
  }
  async price(unique_id, mrp_price, sale_price) {
    const product = await this.searchProduct("ram-modules", unique_id);
    return await this.productPriceUpdate(
      "ram-modules",
      product,
      mrp_price,
      sale_price,
    );
  }
}
module.exports = RAM;
