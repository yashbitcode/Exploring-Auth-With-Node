require("dotenv/config");
const express = require("express");
const app = express();
const userRouter = require("./routes/user.routes");
const { userSessionBasedAuth } = require("./middlewares/userSessionBasedAuth");
const { userJWTBasedAuth } = require("./middlewares/userJWTBasedAuth");
const PORT = process.env.PORT ?? 8000;

app.use(express.json());
// session based
// app.use(userSessionBasedAuth);

// JWT based
app.use(userJWTBasedAuth);

app.use("/", userRouter);
// app.get("/", (req, res) => res.send("hi bro"));

app.listen(PORT, () => console.log("Server is up and running on PORT:", PORT));