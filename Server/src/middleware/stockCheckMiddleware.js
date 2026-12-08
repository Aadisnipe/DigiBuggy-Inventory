const Component = require("../models/componentModel");
const catchAsync = require("../../utils/catchAsync");
const AppError = require("../../utils/AppError");

exports.stockCheck = catchAsync(async (req, res, next) => {
  const comp = await Component.findById(req.params.id);
  if (!comp) {
    return next(new AppError("No Component Found", 404));
  }
  if (!comp.isWebsitePage) {
    return next(new AppError("Create Individual Product Page First", 400));
  }
  if (
    (comp.source === "avs" && req.body.source === "digibuggy") ||
    (comp.source === "digibuggy" && req.body.source === "avs") ||
    comp.source === req.body.source
  ) {
    comp.set(req.body);
    await comp.save();
    return res.status(200).json({
      status: "success",
      message: "updated",
    });
  }
  req.component = comp;
  next();
});
