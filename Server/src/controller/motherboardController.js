const MotherBoard = require("../models/motherboardModel");
const handleFactory = require("../controller/handleFactory");

exports.getAllMotherBoard = handleFactory.getAll(MotherBoard);

exports.getMotherBoard = handleFactory.getOne(MotherBoard);

exports.addMotherBoard = handleFactory.createOne(
  MotherBoard,
  (newMotherBoard) => ({
    name: newMotherBoard.name,
    brand_id: newMotherBoard.brand.id,
    unique_id: newMotherBoard.unique_id,
    mrp_price: newMotherBoard.mrp_price,
    sale_price: newMotherBoard.sale_price,
    //these above need to be rafactor into factory fucntion itself
    socket_id: newMotherBoard.socket.socket_id,
    chipset: newMotherBoard.chipset,
    type_id: newMotherBoard.ramType.type_id,
  }),
);

exports.updateMotherBoard = handleFactory.updateOne(
  MotherBoard,
  ["socket", "chipset", "ramType"],
  (updateMotherBoard, DigiBuggyData = {}) => {
    return {
      name: DigiBuggyData.name ?? updateMotherBoard.name,
      brand_id: DigiBuggyData.brand_id ?? updateMotherBoard.brand?.id,
      old_unique_id: DigiBuggyData.unique_id,
      unique_id: updateMotherBoard.unique_id,
      mrp_price: DigiBuggyData.mrp_price ?? updateMotherBoard.mrp_price,
      sale_price: DigiBuggyData.sale_price ?? updateMotherBoard.sale_price,
      //these above need to be rafactor into factory fucntion itself
      socket_id: DigiBuggyData.socket_id ?? updateMotherBoard.socket.socket_id,
      chipset: DigiBuggyData.chipset ?? updateMotherBoard.chipset,
      type_id: DigiBuggyData.type_id ?? updateMotherBoard.ramType.type_id,
    };
  },
);
