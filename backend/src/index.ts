
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { connectDatabase } from "./config/database.js";
import userRoutes from "./routes/user.route.js";
import authRoutes from "./routes/auth.route.js";
import profileRoutes from "./routes/profile.routes.js";
import schemeRoutes from "./routes/scheme.route.js";
import rewardRoutes from "./routes/reward.route.js";
import rewardWinnerRoutes from "./routes/rewardWinner.routes.js";
import transactionRoutes from "./routes/transaction.routes.js";


dotenv.config();

const app = express();


app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "API is running",
    timestamp: new Date().toISOString(),
  });
});


//api routes
app.use("/api/users", userRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/schemes", schemeRoutes);
app.use("/api/rewards", rewardRoutes);
app.use("/api/reward-winners", rewardWinnerRoutes);
app.use("/api/transactions", transactionRoutes);


const PORT = Number(process.env.PORT) || 5000;
const startServer = async () => {
  try {
   await connectDatabase();
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
} catch (error) {
    console.error("Error starting the server:", error);
    process.exit(1);
  }

}
startServer();