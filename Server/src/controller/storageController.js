const Storage = require("../models/storageModel");
const handleFactory = require("../controller/handleFactory");

exports.getAllStorage = handleFactory.getAll(Storage);

exports.getStorage = handleFactory.getOne(Storage);

exports.addStorage = handleFactory.createOne(Storage, (newStorage) => ({
  name: newStorage.name,
  brand_id: newStorage.brand.id,
  unique_id: newStorage.unique_id,
  mrp_price: newStorage.mrp_price,
  sale_price: newStorage.sale_price,
  type: newStorage.type,
  storage_type: newStorage.storage_type,
  capacity: newStorage.capacity,
  placement: newStorage.placement,
  formFactor: newStorage.formFactor,
  interface: newStorage.interface,
  series: newStorage.series,
}));

exports.updateStorage = handleFactory.updateOne(
  Storage,
  [
    "type",
    "storage_type",
    "capacity",
    "placement",
    "formFactor",
    "interface",
    "series",
  ],
  (updateStorage, DigiBuggyData = {}) => {
    return {
      name: DigiBuggyData.name ?? updateStorage.name,
      brand_id: DigiBuggyData.brand_id ?? updateStorage.brand?.id,
      old_unique_id: DigiBuggyData.unique_id,
      unique_id: updateStorage.unique_id,
      mrp_price: DigiBuggyData.mrp_price ?? updateStorage.mrp_price,
      sale_price: DigiBuggyData.sale_price ?? updateStorage.sale_price,
      type: DigiBuggyData.type ?? updateStorage.type,
      storage_type: DigiBuggyData.storage_type ?? updateStorage.storage_type,
      capacity: DigiBuggyData.capacity ?? updateStorage.capacity,
      placement: DigiBuggyData.placement ?? updateStorage.placement,
      formFactor: DigiBuggyData.formFactor ?? updateStorage.formFactor,
      interface: DigiBuggyData.interface ?? updateStorage.interface,
      series: DigiBuggyData.series ?? updateStorage.series,
    };
  },
);
