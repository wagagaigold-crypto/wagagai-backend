import express from "express";
import cors from "cors";
import router from "./services/route";
import { notFoundHandler, errorHandler } from "./helper/globalErrorHandler";
import { DbInstance } from "./configs/db";
import { credentials } from "./configs/credentials";
import path from "path";
import { resetAdminPasswordFromEnv } from "./helper/adminPasswordReset";

const app = express();

// Render runs the app behind a proxy; trust it so req.ip is the visitor's IP.
app.set("trust proxy", 1);
const port = credentials.port;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());

app.get("/health", (req, res) => {
  res.send(`zinda hai 😅`);
});

app.use(express.static(path.join(__dirname, "../public")));

app.use("/api/v1/", router);

app.use(notFoundHandler);
app.use(errorHandler);

DbInstance.then(async () => {
  console.log("connected to database");

  try {
    await resetAdminPasswordFromEnv();
  } catch (err) {
    console.error("Admin password reset failed:", err);
  }

  app.listen(port, () => {
    console.log(`server is running on port 🚀: ${port}`);
  });
}).catch((err) => {
  console.log("can't connect with the database", err);
  process.exit(1);
});

declare global {
  namespace Express {
    interface Request {
      userInfo: {
        userId: string;
        userName: string;
        userEmail: string;
      };
    }
  }
}
