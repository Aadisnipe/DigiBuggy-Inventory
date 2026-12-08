const cheerio = require("cheerio");
const FormData = require("form-data");
const AppError = require("../AppError");
class Component {
  constructor(session, category, priceEndpoint, listSuffix = "") {
    this.category = category;
    this.priceEndpoint = priceEndpoint; //price update endpoint is not same as category endpoint
    this.listSuffix = listSuffix; // "/data" for RAM
    this.httpClient = session.httpClient; //using this I will make request
  }

  // Like findProduct, but throws if the product isn't on the site.
  async searchProduct(category, query) {
    const product = await this.findProduct(category, query);
    if (product) return product;
    throw new AppError("Product Not found on the DigiBuggy Site", 502);
  }

  // Returns the product row whose unique_id matches, or null if none.
  // query could be name , brand , unique_id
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
    console.log(
      query,
      resp.data.recordsFiltered,
      resp.data.data.map((r) => r.unique_id),
    );
    return resp.data.data.find((item) => item.unique_id === query) ?? null;
  }

  async getForm(url) {
    const response = await this.httpClient.get(url);
    const $ = cheerio.load(response.data);
    const form = $("form").has('input[name="name"]').first(); // all the form has this selector
    const token = form.find('input[name="_token"]').val();
    const action = form.attr("action");
    if (!form.length || !token || !action) {
      throw new AppError("Form not found", 502);
    }
    return { token, action };
  }

  createFormData(token) {
    const body = new FormData();
    body.append("_token", token);
    return body;
  }

  async submitForm(action, body) {
    return this.httpClient.post(action, body, {
      headers: body.getHeaders(),
    });
  }

  getErrorMessage(html) {
    const $ = cheerio.load(html);

    return $(".alert span").first().text().trim();
  }

  async stockUpdate(product) {
    const $ = cheerio.load(product.individual_product);
    const form = $('form[action*="/individual/products/availability"]');
    if (form.length === 0) {
      throw new AppError(
        "Create Indiviual Product to make Changes on DigiBuggy Site",
        502,
      );
    }
    const id = form.find('input[name="id"]').val();
    const token = form.find('input[name="_token"]').val();
    const url = form.attr("action");
    const availability = form.find('input[name="availability"]').val();

    const body = this.createFormData(token);

    body.append("id", id);
    body.append("availability", availability);

    const response = await this.httpClient.post(url, body, {
      headers: body.getHeaders(),
    });
    if (response.status != 200) {
      throw new AppError("Product Stock Not Updated Successfully", 502);
    }
  }

  async deleteProduct(product) {
    // 2. Check whether an Individual Product is linked
    const $individual = cheerio.load(product.individual_product || "");

    const individualEditUrl = $individual(
      'a[href*="/individual/products/edit/"]',
    ).attr("href");

    if (individualEditUrl) {
      // Extract Individual Product ID from its URL
      const individualId = individualEditUrl.match(
        /\/individual\/products\/edit\/(\d+)/,
      )?.[1];

      if (!individualId) {
        throw new AppError("Unable to extract Individual Product ID", 502);
      }

      // Extract CSRF token from the linked product's HTML
      const token = $individual('form input[name="_token"]').first().val();

      if (!token) {
        throw new AppError("CSRF token not found", 502);
      }

      // 3. Delete Individual Product first
      const individualBody = new URLSearchParams({
        _token: token,
      });

      const individualResponse = await this.httpClient.delete(
        `/individual/products/${individualId}`,
        {
          data: individualBody,
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            "X-Requested-With": "XMLHttpRequest",
            Accept: "application/json",
          },
        },
      );

      // 4. Verify Individual Product deletion
      if (!individualResponse.data?.success) {
        throw new AppError(
          "Failed to delete Individual Product. GPU deletion aborted.",
          502,
        );
      }

      console.log(`Individual Product ${individualId} deleted successfully`);
    } else {
      console.log("No linked Individual Product found");
    }

    // 5. Delete the GPU component
    const $component = cheerio.load(product.actions || product.action || "");

    const deleteForm = $component("form.delete-form");

    if (!deleteForm.length) {
      throw new AppError("GPU delete form not found", 502);
    }

    const componentToken = deleteForm.find('input[name="_token"]').val();

    const componentUrl = deleteForm.attr("action");

    if (!componentToken || !componentUrl) {
      throw new AppError("Invalid GPU delete form", 502);
    }

    const componentBody = new URLSearchParams({
      _token: componentToken,
      _method: "DELETE",
    });

    // 6. Submit component deletion
    // After deleting, DigiBuggy redirects "back" to the last page it remembers,
    // which can be the Individual Product page we just deleted -> 404. So the
    // HTTP result of this request is unreliable; we keep the error and decide
    // by checking whether the GPU is still on the site.
    let requestError = null;
    try {
      await this.httpClient.post(componentUrl, componentBody, {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          "X-Requested-With": "XMLHttpRequest",
        },
      });
    } catch (err) {
      requestError = err;
    }

    // 7. Verify the GPU is really gone
    const stillThere = await this.findProduct(this.category, product.unique_id);
    if (stillThere) {
      if (requestError) throw requestError; // real failure: surface it
      throw new AppError("GPU was not deleted on DigiBuggy", 502);
    }
  }
  async createIndividualProduct(category, product) {
    // 1. Check if Individual Product already exists
    const $individual = cheerio.load(product.individual_product || "");

    const existingLink = $individual(
      'a[href*="/admin/individual/products/edit/"]',
    ).attr("href");

    if (existingLink) {
      return {
        individualPageLink: existingLink,
      };
    }

    // 2. Individual Product doesn't exist
    // Extract creation URL from component action HTML
    const $action = cheerio.load(product.actions || product.action || "");

    const createLink = $action(
      'a[href*="/admin/individual/products/create-from-component"]',
    ).attr("href");

    if (!createLink) {
      throw new AppError("Individual Product creation link not found", 404);
    }

    // 3. Trigger creation with GET
    await this.httpClient.get(createLink);

    // 4. Search the component again to get updated data
    const updatedProduct = await this.searchProduct(
      category,
      product.unique_id,
    );

    // 5. Extract newly created Individual Product link
    const $updated = cheerio.load(updatedProduct.individual_product || "");

    const newLink = $updated(
      'a[href*="/admin/individual/products/edit/"]',
    ).attr("href");

    if (!newLink) {
      throw new AppError(
        "Individual Product was not created successfully",
        500,
      );
    }

    return {
      individualPageLink: newLink,
    };
  }
  async productPriceUpdate(category, product, mrp_price, sale_price) {
    // RAM keeps the status form (with _token) in status_block, GPU keeps it in status
    const $status = cheerio.load(product.status_block || product.status || "");
    const token = $status('input[name="_token"]').val();

    const id = product.id;

    if (!token) {
      throw new AppError("CSRF token not found", 502);
    }
    if (!mrp_price || !sale_price) {
      throw new AppError("MRP and Sale Price are required", 400);
    }
    // 4. Create request body
    const body = new URLSearchParams({
      _token: token,
      id: String(id),
      mrp_price: String(mrp_price),
      sale_price: String(sale_price),
    });
    // 5. Send POST request
    const response = await this.httpClient.post(
      `/${this.priceEndpoint}/update-price`,
      body,
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
          "X-Requested-With": "XMLHttpRequest",
          Accept: "*/*",
        },
      },
    );

    return response.data;
  }
}
module.exports = Component;
