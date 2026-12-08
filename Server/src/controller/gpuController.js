const GPU = require("../models/gpuModel");
const handleFactory = require("../controller/handleFactory");

exports.getAllGpu = handleFactory.getAll(GPU);

exports.getGpu = handleFactory.getOne(GPU);

exports.addGpu = handleFactory.createOne(GPU, (newGpu) => ({
  name: newGpu.name,
  brand_id: newGpu.brand.id,
  unique_id: newGpu.unique_id,
  mrp_price: newGpu.mrp_price,
  sale_price: newGpu.sale_price,
  memory_size: newGpu.memory_size,
  memory_type: newGpu.memory_type,
}));

exports.updateGpu = handleFactory.updateOne(
  GPU,
  ["memory_size", "memory_type", "chipset", "cardLineUp", "edition"],
  (updateGpu, DigiBuggyData = {}) => {
    return {
      name: DigiBuggyData.name ?? updateGpu.name,
      brand_id: DigiBuggyData.brand_id ?? updateGpu.brand?.id,
      old_unique_id: DigiBuggyData.unique_id,
      unique_id: updateGpu.unique_id,
      mrp_price: DigiBuggyData.mrp_price ?? updateGpu.mrp_price,
      sale_price: DigiBuggyData.sale_price ?? updateGpu.sale_price,
      memory_size: DigiBuggyData.memory_size ?? updateGpu.memory_size,
      memory_type: DigiBuggyData.memory_type ?? updateGpu.memory_type,
    };
  },
);
