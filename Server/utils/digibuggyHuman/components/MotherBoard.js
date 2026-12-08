const fs = require("fs");
const Component = require("../Componet");
const AppError = require("../../AppError");
class MotherBoard extends Component {
  constructor(session) {
    super(session, "motherboards", "motherboards");
  }

  async create({
    name,
    brand_id,
    sku_id,
    unique_id,
    mrp_price,
    sale_price,
    socket_id,
    chipset,
    type_id, // ram type id, e.g. 1 for DDR4
    imagePath = null,
  } = {}) {
    const requiredFields = {
      name,
      brand_id,
      unique_id,
      mrp_price,
      sale_price,
      socket_id,
      chipset,
      type_id,
    };

    const missingFields = Object.entries(requiredFields)
      .filter(([key, value]) => value == null || value === "")
      .map(([key]) => key);

    if (missingFields.length > 0) {
      throw new AppError(
        `Missing required MotherBoard fields: ${missingFields.join(", ")}`,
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
    if (sku_id) body.append("sku_id", sku_id);
    body.append("unique_id", unique_id);
    body.append("mrp_price", String(mrp_price));
    body.append("sale_price", String(sale_price));
    body.append("socket_id", String(socket_id));
    body.append("chipset", chipset);
    // site's select is multiple, so the field name stays ram_type_id[]
    body.append("ram_type_id[]", String(type_id));

    const response = await this.submitForm(action, body);
    if (response.data.success !== true) {
      throw new AppError(
        response.data.message || "MotherBoard creation failed",
        502,
      );
    }
  }

  async edit({
    name,
    brand_id,
    sku_id,
    old_unique_id,
    unique_id,
    mrp_price,
    sale_price,
    socket_id,
    chipset,
    type_id,
    imagePath = null,
  } = {}) {
    const requiredFields = {
      name,
      brand_id,
      old_unique_id,
      unique_id,
      mrp_price,
      sale_price,
      socket_id,
      chipset,
      type_id,
    };

    const missingFields = Object.entries(requiredFields)
      .filter(([key, value]) => value == null || value === "")
      .map(([key]) => key);

    if (missingFields.length) {
      throw new AppError(
        `Missing required MotherBoard fields: ${missingFields.join(", ")}`,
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
    body.append("brand_id", String(brand_id));
    if (sku_id) body.append("sku_id", sku_id);
    body.append("unique_id", unique_id);
    body.append("mrp_price", String(mrp_price));
    body.append("sale_price", String(sale_price));
    body.append("socket_id", String(socket_id));
    body.append("chipset", chipset);
    body.append("ram_type_id[]", String(type_id));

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
module.exports = MotherBoard;
