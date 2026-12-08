const Component = require("../models/componentModel");
const catchAsync = require("../../utils/catchAsync");
const AppError = require("../../utils/AppError");

exports.checkCreatePage = catchAsync(async (req, res, next) => {
  const comp = await Component.findById(req.params.id);
  if (!comp) {
    return next(new AppError("No Component Found", 404));
  }
  if (comp.isWebsitePage || comp.individualPageLink) {
    return next(new AppError("Product Page Already Exsit", 400));
  }
  req.component = comp;
  next();
});
