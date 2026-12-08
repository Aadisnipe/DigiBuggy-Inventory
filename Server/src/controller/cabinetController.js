const Cabinet = require("../models/cabinetModel");
const handleFactory = require("../controller/handleFactory");

exports.getAllCabinet = handleFactory.getAll(Cabinet);

exports.getCabinet = handleFactory.getOne(Cabinet);

exports.addCabinet = handleFactory.createOne(Cabinet, (newCabinet) => ({
  name: newCabinet.name,
  brand_id: newCabinet.brand.id,
  mrp_price: newCabinet.mrp_price,
  sale_price: newCabinet.sale_price,
  //these above need to be rafactor into factory fucntion itself
  radiator_support: newCabinet.radiator_support,
}));

exports.updateCabinet = handleFactory.updateOne(
  Cabinet,
  ["radiator_support"],
  (updateCabinet, DigiBuggyData = {}) => {
    return {
      name: DigiBuggyData.name ?? updateCabinet.name,
      brand_id: DigiBuggyData.brand_id ?? updateCabinet.brand?.id,
      // for cabinets unique_id is the old name, used to find it on DigiBuggy
      old_unique_id: DigiBuggyData.unique_id,
      mrp_price: DigiBuggyData.mrp_price ?? updateCabinet.mrp_price,
      sale_price: DigiBuggyData.sale_price ?? updateCabinet.sale_price,
      //these above need to be rafactor into factory fucntion itself
      radiator_support:
        DigiBuggyData.radiator_support ?? updateCabinet.radiator_support,
    };
  },
);
