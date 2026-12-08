const app = require("./app");
const dotenv = require("dotenv").config({ path: "./config.env" });
const mongoose = require("mongoose");
// Global Mongoose String settings
mongoose.Schema.Types.String.set({
  trim: true,
});
const digibuggy = require("../utils/digibuggyHuman/DigiBuggy");
//Connecting to Database
const Db = process.env.DATABASE.replace(
  "<db_password>",
  process.env.DATABASE_PASSWORD,
);
mongoose.connect(Db).then(() => {
  console.log("Database Connected Successfully");
});

(async function startServer() {
  await digibuggy.doLogin();
  app.listen(process.env.PORT, () => {
    console.log(`Server is running!!!! on port ${process.env.PORT}`);
  });
})();
