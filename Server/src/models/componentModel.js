const mongoose = require("mongoose");

// Snapshot of what the scraper saw on the linked site.
// Only exists after the first successful scrape.
const scrapedSchema = new mongoose.Schema({
  inStock: { type: Boolean, required: true },
  mrp_price: { type: Number, min: 0 }, // some sites show only one price
  sale_price: { type: Number, required: true, min: 0 },
});

const priceReferenceSchema = new mongoose.Schema({
  siteName: { type: String, required: true },
  link: { type: String, required: true },
  // optional: a url can be added before it has ever been scraped
  scraped: { type: scrapedSchema, default: undefined },
});

const componentSchema = new mongoose.Schema(
  {
    brand: {
      id: {
        type: Number,
        required: true,
      },
      name: {
        type: String,
        required: true,
        lowercase: true,
      },
    },
    unique_id: {
      type: String,
      unique: true,
      lowercase: true,
    },
    name: { type: String, required: true },
    mrp_price: { type: Number, required: true, min: 1 },
    sale_price: {
      type: Number,
      min: 1,
      required: true,
      validate: {
        validator: function (value) {
          return value <= this.mrp_price;
        },
        message: "Sale price can't be greater than MRP",
      },
    },
    cost_price: {
      type: Number,
    },
    source: {
      type: String,
      lowercase: true,
      enum: {
        values: ["avs", "digibuggy", "back2back", "ondemand"],
        message:
          "{VALUE} is not the correct option , your option are avs, digibuggy , back2back and ondemand",
      },
      default: "ondemand",
    },
    isWebsitePage: {
      type: Boolean,
      default: false,
    },
    individualPageLink: {
      type: String,
    },
    isactive: { type: Boolean, default: true }, //this is basically soft delete
    needReview: {
      type: Boolean,
      default: false,
    },
    urls: { type: [priceReferenceSchema], default: [] },
    // set only when the price is refreshed by scraping the url link,
    // manual price edits never touch this
    priceUpdatedByLink: { type: Date, default: null },
    priceRecord: {
      type: [Number],
      default: [],
      validate: {
        validator: (arr) => arr.length <= 90,
        message: "Maximum 90 entries",
      },
    },
  },
  {
    discriminatorKey: "category", // becomes your "Category" field
    timestamps: true,
  },
);

const Component = mongoose.model("Component", componentSchema);

module.exports = Component;
