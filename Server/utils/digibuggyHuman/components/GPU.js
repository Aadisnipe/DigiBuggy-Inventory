const Component = require("../Componet");
const AppError = require("../../AppError");
class GPU extends Component {
  constructor(session) {
    super(session, "graphics_cards", "graphics_card");
  }

  async create({
    name,
    brand_id,
    unique_id,
    mrp_price,
    sale_price,
    memory_size,
    memory_type,
    imagePath = null,
  } = {}) {
    const requiredFields = {
      name,
      brand_id,
      unique_id,
      mrp_price,
      sale_price,
      memory_size,
      memory_type,
    };

    const missingFields = Object.entries(requiredFields)
      .filter(([key, value]) => value == null || value === "")
      .map(([key]) => key);

    if (missingFields.length > 0) {
      throw new AppError(
        `Missing required GPU fields: ${missingFields.join(", ")}`,
        400,
      );
    }
    const { token, action } = await this.getForm(`${this.category}/create`);
    const body = this.createFormData(token);

    if (imagePath) {
      body.append("image", fs.createReadStream(imagePath));
    }

    body.append("name", name);
    body.append("brand_id", String(brand_id));
    body.append("unique_id", unique_id);
    body.append("mrp_price", String(mrp_price));
    body.append("sale_price", String(sale_price));
    body.append("memory_size", String(memory_size));
    body.append("memory_type", memory_type);

    const response = await this.submitForm(action, body);
    if (response.data.success !== true) {
      throw new AppError(response.data.message || "GPU creation failed", 502);
    }
  }
  async edit({
    name,
    brand_id,
    old_unique_id,
    unique_id,
    mrp_price,
    sale_price,
    memory_size,
    memory_type,
    imagePath = null,
  } = {}) {
    const requiredFields = {
      name,
      brand_id,
      old_unique_id,
      unique_id,
      mrp_price,
      sale_price,
      memory_size,
      memory_type,
    };

    const missingFields = Object.entries(requiredFields)
      .filter(([key, value]) => value == null || value === "")
      .map(([key]) => key);

    if (missingFields.length) {
      throw new AppError(
        `Missing required GPU fields: ${missingFields.join(", ")}`,
        400,
      );
    }
    const { id } = await this.searchProduct("graphics_cards", old_unique_id);
    const { token } = await this.getForm(
      `${this.category}/${id}/edit`,
      'form:has(input[name="name"])',
    );

    const body = this.createFormData(token);

    body.append("_method", "PUT");

    if (imagePath) {
      body.append("image", fs.createReadStream(imagePath));
    }

    body.append("name", name);
    body.append("brand_id", String(brand_id));
    body.append("unique_id", unique_id);
    body.append("mrp_price", String(mrp_price));
    body.append("sale_price", String(sale_price));
    body.append("memory_size", String(memory_size));
    body.append("memory_type", memory_type);

    const resp = await this.submitForm(`${this.category}/${id}`, body);
    if (!resp.data.includes("updated successfully.")) {
      throw new AppError("Something Went Wrong", 502);
    }
  }
  async stock(unique_id) {
    const product = await this.searchProduct("graphics_cards", unique_id);
    await this.stockUpdate(product);
  }

  async delete(unique_id) {
    const product = await this.searchProduct("graphics_cards", unique_id);
    await this.deleteProduct(product);
  }
  async page(unique_id) {
    const product = await this.searchProduct("graphics_cards", unique_id);
    return await this.createIndividualProduct("graphics_cards", product);
  }
  async price(unique_id, mrp_price, sale_price) {
    const product = await this.searchProduct("graphics_cards", unique_id);
    return await this.productPriceUpdate(
      "graphics_cards",
      product,
      mrp_price,
      sale_price,
    );
  }
}
module.exports = GPU;
