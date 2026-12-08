const fs = require("fs");

const brands = JSON.parse(
  fs.readFileSync(
    "/Users/dev/Code_files/Projects/Product_Operations_Manager/Server/utils/uniqueBrand.json",
  ),
  "utf-8",
);
const chipesets = JSON.parse(
  fs.readFileSync(
    "/Users/dev/Code_files/Projects/Product_Operations_Manager/Server/utils/uniqueChipSet.json",
  ),
);
const memory_types = JSON.parse(
  fs.readFileSync(
    "/Users/dev/Code_files/Projects/Product_Operations_Manager/Server/utils/uniqueMemType.json",
  ),
);
const memory_sizes = JSON.parse(
  fs.readFileSync(
    "/Users/dev/Code_files/Projects/Product_Operations_Manager/Server/utils/uniqueMemSize.json",
  ),
);
const editions = JSON.parse(
  fs.readFileSync(
    "/Users/dev/Code_files/Projects/Product_Operations_Manager/Server/utils/uniqueEdition.json",
  ),
);
const ramTypes = JSON.parse(
  fs.readFileSync(
    "/Users/dev/Code_files/Projects/Product_Operations_Manager/Server/utils/ramType.json",
  ),
);
const sockets = JSON.parse(
  fs.readFileSync(
    "/Users/dev/Code_files/Projects/Product_Operations_Manager/Server/utils/socket.json",
  ),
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
