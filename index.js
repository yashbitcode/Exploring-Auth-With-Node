require("dotenv/config");
const express = require("express");
const app = express();
const userRouter = require("./routes/user.routes");
const adminRouter = require("./routes/admin.routes");
const { userJWTBasedAuth } = require("./middlewares/JWTBasedAuth.middleware");
const PORT = process.env.PORT ?? 8000;

app.use(express.json());
// session based
// app.use(userSessionBasedAuth);

// JWT based
app.use(userJWTBasedAuth);

app.use("/", userRouter);
app.use("/", adminRouter);
// app.get("/", (req, res) => res.send("hi bro"));

app.listen(PORT, () => console.log("Server is up and running on PORT:", PORT));