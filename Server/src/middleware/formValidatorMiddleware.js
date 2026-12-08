const fs = require("fs");
const path = require("path");
const AppError = require("../../utils/AppError");
const brands = JSON.parse(
  fs.readFileSync(path.join(__dirname, "../../utils/uniqueBrand.json"), "utf-8"),
);
const chipsets = JSON.parse(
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
//later add speed , capacity check :-)

exports.compValidate = (req, res, next) => {
  const { brand, chipset, memory_size, memory_type, edition, ramType, socket } =
    req.body;
  // Case-insensitive, string-safe comparison
  const norm = (v) => String(v).trim().toLowerCase();

  if (brand && !brands.some((b) => norm(b.id) === norm(brand.id))) {
    return next(new AppError("Brand not in the list", 400));
  }
  if (
    !req.originalUrl.includes("motherboard") &&
    chipset &&
    !chipsets.some((ch) => norm(ch.chip) === norm(chipset))
  ) {
    return next(new AppError("Chipset not in the list", 400));
  }
  if (
    memory_size &&
    !memory_sizes.some((mt) => norm(mt.memory_size) === norm(memory_size))
  ) {
    return next(new AppError("Memory size not in the list", 400));
  }
  if (
    memory_type &&
    !memory_types.some((ms) => norm(ms.memory_type) === norm(memory_type))
  ) {
    return next(new AppError("Memory type not in the list", 400));
  }
  if (edition && !editions.some((ed) => norm(ed.edition) === norm(edition))) {
    return next(new AppError("Edition not in the list", 400));
  }
  if (
    ramType &&
    !ramTypes.some((rmty) => norm(rmty.type_id) === norm(ramType.type_id))
  ) {
    return next(new AppError("Ram Type not in the list", 400));
  }
  if (
    socket &&
    !sockets.some((socket) => norm(socket.socket_id) === norm(socket.socket_id))
  ) {
    return next(new AppError("Ram Type not in the list", 400));
  }
  next();
};
