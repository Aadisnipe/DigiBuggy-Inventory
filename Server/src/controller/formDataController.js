const fs = require("fs");
const path = require("path");

const brands = JSON.parse(
  fs.readFileSync(path.join(__dirname, "../../utils/uniqueBrand.json"), "utf-8"),
);
const chipesets = JSON.parse(
  fs.readFileSync(path.join(__dirname, "../../utils/uniqueChipSet.json"), "utf-8"),
);
const memory_types = JSON.parse(
  fs.readFileSync(path.join(__dirname, "../../utils/uniqueMemType.json"), "utf-8"),
);
const memory_sizes = JSON.parse(
  fs.readFileSync(path.join(__dirname, "../../utils/uniqueMemSize.json"), "utf-8"),
);
const editions = JSON.parse(
  fs.readFileSync(path.join(__dirname, "../../utils/uniqueEdition.json"), "utf-8"),
);
const ramTypes = JSON.parse(
  fs.readFileSync(path.join(__dirname, "../../utils/ramType.json"), "utf-8"),
);
const sockets = JSON.parse(
  fs.readFileSync(path.join(__dirname, "../../utils/socket.json"), "utf-8"),
);
// send all brands
exports.getAllFormData = async (req, res) => {
  try {
    const { info } = req.params;
    let data = {};
    switch (info) {
      case "brands":
        data = brands;
        break;
      case "chipsets":
        data = chipesets;
        break;
      case "memtypes":
        data = memory_types;
        break;
      case "memsizes":
        data = memory_sizes;
        break;
      case "editions":
        data = editions;
        break;
      case "ramTypes":
        data = ramTypes;
        break;
      case "sockets":
        data = sockets;
        break;
      default:
        throw new Error(
          `No Such info as ${info} available. Recheck Available Option`,
        );
    }
    res.status(200).json({
      status: "success",
      length: data.length,
      data,
    });
  } catch (error) {
    res.status(400).json({
      status: "error",
      error: error.message,
    });
  }
};
