const PSU = require("../models/psuModel");
const handleFactory = require("../controller/handleFactory");

exports.getAllPSU = handleFactory.getAll(PSU);

exports.getPSU = handleFactory.getOne(PSU);

exports.addPSU = handleFactory.createOne(PSU, (newPSU) => ({
  name: newPSU.name,
  brand_id: newPSU.brand.id,
  unique_id: newPSU.unique_id,
  mrp_price: newPSU.mrp_price,
  sale_price: newPSU.sale_price,
  //these above need to be rafactor into factory fucntion itself
  wattage: newPSU.wattage,
  efficiency_rating: newPSU.efficiency_rating,
  model: newPSU.model,
  formFactor: newPSU.formFactor,
  modularity: newPSU.modularity,
}));

exports.updatePSU = handleFactory.updateOne(
  PSU,
  ["wattage", "efficiency_rating", "model", "formFactor", "modularity"],
  (updatePSU, DigiBuggyData = {}) => {
    return {
      name: DigiBuggyData.name ?? updatePSU.name,
      brand_id: DigiBuggyData.brand_id ?? updatePSU.brand?.id,
      old_unique_id: DigiBuggyData.unique_id,
      unique_id: updatePSU.unique_id,
      mrp_price: DigiBuggyData.mrp_price ?? updatePSU.mrp_price,
      sale_price: DigiBuggyData.sale_price ?? updatePSU.sale_price,
      //these above need to be rafactor into factory fucntion itself
      wattage: DigiBuggyData.wattage ?? updatePSU.wattage,
      efficiency_rating:
        DigiBuggyData.efficiency_rating ?? updatePSU.efficiency_rating,
      model: DigiBuggyData.model ?? updatePSU.model,
      formFactor: DigiBuggyData.formFactor ?? updatePSU.formFactor,
      modularity: DigiBuggyData.modularity ?? updatePSU.modularity,
    };
  },
);
