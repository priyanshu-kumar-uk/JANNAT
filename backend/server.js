import app from "./src/app.js";
import { connectToDB } from "./src/config/db.config.js";
import { ENV } from "./src/config/env.config.js";
import { startPeriodResultScheduler } from "./src/modules/parity/period.service.js";

const port = ENV.PORT || 8000;

connectToDB().then(() => {
    startPeriodResultScheduler();
});

app.listen(port, () => {
    console.log("Server is running on port ", port);
});
