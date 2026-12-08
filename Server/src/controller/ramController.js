const RAM = require("../models/ramModel");
const handleFactory = require("../controller/handleFactory");

exports.getAllRam = handleFactory.getAll(RAM);

exports.getRam = handleFactory.getOne(RAM);

exports.addRam = handleFactory.createOne(RAM, (newRam) => ({
  name: newRam.name,
  brand_id: newRam.brand.id,
  unique_id: newRam.unique_id,
  mrp_price: newRam.mrp_price,
  sale_price: newRam.sale_price,
  type_id: newRam.ramType.type_id,
  capacity: newRam.capacity,
  speed: newRam.speed,
  type: newRam.type,
}));

exports.updateRam = handleFactory.updateOne(
  RAM,
  ["capacity", "speed", "ramSeries", "type", "ramType"],
  (updateRam, DigiBuggyData = {}) => {
    return {
      name: DigiBuggyData.name ?? updateRam.name,
      brand_id: DigiBuggyData.brand_id ?? updateRam.brand?.id,
      old_unique_id: DigiBuggyData.unique_id,
      unique_id: updateRam.unique_id,
      mrp_price: DigiBuggyData.mrp_price ?? updateRam.mrp_price,
      sale_price: DigiBuggyData.sale_price ?? updateRam.sale_price,
      capacity: DigiBuggyData.capacity ?? updateRam.capacity,
      speed: DigiBuggyData.speed ?? updateRam.speed,
      type: DigiBuggyData.type ?? updateRam.type,
      type_id: DigiBuggyData.type_id ?? updateRam.ramType.type_id,
    };
  },
);
