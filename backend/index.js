require("node:dns").setServers(["1.1.1.1", "8.8.8.8"]);
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { swaggerUI, specs } = require("./config/swagger");
const authRouter = require("./routes/authRoute");
const userRouter = require("./routes/userRouter");
const adminRouter = require("./routes/adminRouter");
const vendorRouter = require("./routes/vendorRouter");
const mongoDBConfig = require("./config/mongoDBConfig");
const {
  adminMiddleware,
  vendorMiddleware,
  userMiddleware,
} = require("./middlewares/roleMiddleware");
const app = express();

app.use(express.json());
app.use(cors());
app.use("/uploads", express.static("uploads"));
app.use("/api-docs", swaggerUI.serve, swaggerUI.setup(specs));
mongoDBConfig();

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/user", userMiddleware, userRouter);
app.use("/api/v1/admin", adminMiddleware, adminRouter);
app.use("/api/v1/vendor", vendorRouter);

const port = process.env.PORT || 5000;
app.listen(5000, () => {
  console.log(`Server is running on port: ${port}`);
});
