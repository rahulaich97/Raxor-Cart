import dns from "dns";
dns.setServers(["8.8.8.8", "8.8.4.4"]);
import userRoute from "./routes/userRoutes.js";

import express from "express";
import "dotenv/config";
import connectDB from "./database/db.js";

const app = express();
const PORT = process.env.PORT || 3000;

//middleware
app.use(express.json());

app.use("/api/v1/user", userRoute);

//http://localhost:8000/api/v1/user/register

app.listen(PORT, () => {
  connectDB();
  console.log(`server listening at port :${PORT}`);
});
