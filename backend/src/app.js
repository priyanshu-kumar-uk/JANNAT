import express from "express";
import cookieParser from "./middlewares/cookie.middleware.js";
import authRoutes from "./modules/auth/auth.routes.js";
import parityRoutes from "./modules/parity/parity.routes.js";
import betRoutes from "./modules/bet/bet.routes.js";
import adminRoutes from "./modules/admin/admin.routes.js";
import rechargeRoutes from "./modules/recharge/recharge.routes.js";
import withdrawRoutes from "./modules/withdraw/withdraw.routes.js";

const app = express();

// Enable CORS for client requests
app.use((req, res, next) => {
    const origin = req.headers.origin;
    if (origin) {
        res.setHeader("Access-Control-Allow-Origin", origin);
    } else {
        res.setHeader("Access-Control-Allow-Origin", "*");
    }
    res.setHeader("Access-Control-Allow-Credentials", "true");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
    if (req.method === "OPTIONS") {
        return res.sendStatus(200);
    }
    next();
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser);

app.get("/", (req, res) => {
    res.send("Hello World!");
});

app.use("/api/auth", authRoutes);
app.use("/api/parity", parityRoutes);
app.use("/api/bet", betRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/recharge", rechargeRoutes);
app.use("/api/withdraw", withdrawRoutes);

export default app;
