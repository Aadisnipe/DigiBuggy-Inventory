const mongoose = require("mongoose");
const catchAsync = require("../../utils/catchAsync");
const AppError = require("../../utils/AppError");
const ApiFeatures = require("../../utils/ApiFeatures");
const digibuggy = require("../../utils/digibuggyHuman/DigiBuggy");

exports.deleteOne = (Model) =>
  catchAsync(async (req, res, next) => {
    const doc = await Model.findByIdAndDelete(req.params.id);
    if (!doc) {
      return next(new AppError("No document is found", 404));
    }
    res.status(202).json({
      status: "success",
      data: null,
    });
  });

exports.updateOne = (Model, bothWhereFields, buildPayload) => {
  //bothWhereFields these field are those field which update on DB as well as on
  //Digibuggy Site
  bothWhereFields = [
    "brand",
    "name",
    "mrp_price",
    "sale_price",
    ...bothWhereFields,
  ];
  return catchAsync(async (req, res, next) => {
    delete req.body?.priceUpdatedByLink; // manual edits must not change this
    if (
      Object.hasOwn(req.body ?? {}, "source") ||
      Object.hasOwn(req.body ?? {}, "isWebsitePage") ||
      Object.hasOwn(req.body ?? {}, "needReview")
    ) {
      return next(
        new AppError("This Operation is not allowed on this Route", 400),
      );
    }
    const oldinfo = await Model.findById(req.params.id); // because .save() will change the unique id and then
    //it will not find our product at digibuggy site
    if (!oldinfo) {
      return next(new AppError("No Product Found !!!", 404));
    }
    const unique_id = oldinfo.unique_id;
    let newComp;
    const DigiBuggyData = {}; // this only contain the field which digibuggy accepts

    for (const key of bothWhereFields) {
      if (Object.hasOwn(req.body, key)) {
        DigiBuggyData[key] = req.body[key];
      }
    }

    if (Object.keys(DigiBuggyData).length > 0) {
      const session = await mongoose.startSession();
      try {
        session.startTransaction();
        oldinfo.set(req.body);
        newComp = await oldinfo.save({ session }); // this is my doc saved in DB
        DigiBuggyData.unique_id = unique_id;
        //YOU HAVE TO REFACTOR IT
        //brand to brand.id
        if (req.body.brand) {
          DigiBuggyData.brand_id = DigiBuggyData.brand.id;
          delete DigiBuggyData.brand;
        }
        //ramType to ramType.type_id
        if (req.body.ramType) {
          DigiBuggyData.type_id = DigiBuggyData.ramType.type_id;
          delete DigiBuggyData.ramType;
        }
        if (req.body.socket) {
          DigiBuggyData.socket_id = DigiBuggyData.socket.socket_id;
          delete DigiBuggyData.socket;
        }
        await digibuggy.editComp(
          newComp.category,
          buildPayload(newComp, DigiBuggyData),
        );
        try {
          await session.commitTransaction();
        } catch (err) {
          console.error(
            `ORPHAN on DigiBuggy, new unique_id=${newComp.unique_id} old unique_id=${unique_id}`,
            err,
          );
          throw new AppError(
            `${newComp.category} was Updated on DigiBuggy but failed to save locally. Needs manual sync.`,
            500,
          );
        }
      } catch (err) {
        if (session.inTransaction()) await session.abortTransaction();
        throw err;
      } finally {
        await session.endSession();
      }
    } else {
      oldinfo.set(req.body);
      newComp = await oldinfo.save();
    }
    res.status(200).json({
      status: "success",
      data: {
        data: newComp,
      },
    });
  });
};

exports.createOne = (Model, buildPayload) =>
  catchAsync(async (req, res, next) => {
    delete req.body?.priceUpdatedByLink; // only the link price updater may set this
    const session = await mongoose.startSession();
    let newComp;
    try {
      session.startTransaction();
      newComp = new Model(req.body); // newComp is the document saved in Our DB
      await newComp.save({ session });
      await digibuggy.createComp(newComp.category, buildPayload(newComp));
      try {
        await session.commitTransaction(); // 3. commit
      } catch (err) {
        console.error(
          `ORPHAN on DigiBuggy, product_id=${newComp.unique_id}`,
          err,
        );
        throw new AppError(
          `${newComp.category} was created on DigiBuggy but failed to save locally. Needs manual sync.`,
          500,
        );
      }
    } catch (err) {
      if (session.inTransaction()) await session.abortTransaction();
      throw err;
    } finally {
      await session.endSession();
    }
    res.status(201).json({
      status: "success",
      data: {
        data: newComp,
      },
    });
  });

exports.getOne = (Model, popOptions) =>
  catchAsync(async (req, res, next) => {
    let query = Model.findById(req.params.id);
    if (popOptions) query = query.populate(popOptions);
    const doc = await query;
    if (!doc) {
      return next(new AppError("No document is found", 404));
    }
    res.status(200).json({
      status: "success",
      data: {
        data: doc,
      },
    });
  });

exports.getAll = (Model) =>
  catchAsync(async (req, res, next) => {
    //Allow nested routes
    let filter = {}; // this only work for nested tour/review
    if (req.params.tourID) filter = { tour: req.params.tourID };
    const features = new ApiFeatures(Model.find(filter), req.query)
      .filter()
      .sort()
      .limitFields()
      .pagination();
    const docs = await features.query;
    res.status(200).json({
      status: "success",
      length: docs.length,
      data: {
        data: docs,
      },
    });
  });
