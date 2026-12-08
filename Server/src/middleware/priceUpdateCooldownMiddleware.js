const Component = require("../models/componentModel");
const AppError = require("../../utils/AppError");
const catchAsync = require("../../utils/catchAsync");

const COOLDOWN_MS = process.env.COOLDOWN_MS; // 6 hours

// Skips the link price update if this product was already updated by link
// within the last 6 hours. Manual price edits don't count (they never touch
// priceUpdatedByLink).
exports.priceUpdateCooldown = catchAsync(async (req, res, next) => {
  const comp = await Component.findById(req.params.id);
  if (!comp) {
    return next(new AppError("No Product Found !!!", 404));
  }

  const lastUpdate = comp.priceUpdatedByLink;
  if (lastUpdate && Date.now() - lastUpdate.getTime() < Number(COOLDOWN_MS)) {
    return res.status(200).json({
      status: "success",
      message: "updated",
      data: {
        data: comp,
      },
    });
  }

  req.component = comp; // reuse in the controller, no second lookup
  next();
});
