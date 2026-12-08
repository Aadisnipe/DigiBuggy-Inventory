const CpuCooler = require("../models/cpuCoolerModel");
const handleFactory = require("../controller/handleFactory");

exports.getAllCpuCooler = handleFactory.getAll(CpuCooler);

exports.getCpuCooler = handleFactory.getOne(CpuCooler);

exports.addCpuCooler = handleFactory.createOne(CpuCooler, (newCooler) => ({
  name: newCooler.name,
  brand_id: newCooler.brand.id,
  unique_id: newCooler.unique_id,
  mrp_price: newCooler.mrp_price,
  sale_price: newCooler.sale_price,
  //these above need to be rafactor into factory fucntion itself
  variant: newCooler.variant,
  radiator_size: newCooler.radiator_size,
}));

exports.updateCpuCooler = handleFactory.updateOne(
  CpuCooler,
  // coolerType is not on DigiBuggy, but it is part of unique_id,
  // so changing it must still push the new unique_id to the site
  ["variant", "radiator_size", "coolerType"],
  (updateCooler, DigiBuggyData = {}) => {
    return {
      name: DigiBuggyData.name ?? updateCooler.name,
      brand_id: DigiBuggyData.brand_id ?? updateCooler.brand?.id,
      old_unique_id: DigiBuggyData.unique_id,
      unique_id: updateCooler.unique_id,
      mrp_price: DigiBuggyData.mrp_price ?? updateCooler.mrp_price,
      sale_price: DigiBuggyData.sale_price ?? updateCooler.sale_price,
      //these above need to be rafactor into factory fucntion itself
      variant: DigiBuggyData.variant ?? updateCooler.variant,
      radiator_size: DigiBuggyData.radiator_size ?? updateCooler.radiator_size,
    };
  },
);
