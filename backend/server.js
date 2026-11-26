import app from "./src/app.js";
import { connectToDB } from "./src/config/db.config.js";
import { ENV } from "./src/config/env.config.js";

const port = ENV.PORT || 8000;

connectToDB();

app.listen(port, () => {
    console.log("Server is running on port ", port);
});
