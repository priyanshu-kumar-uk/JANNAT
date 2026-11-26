if (typeof process.loadEnvFile === "function") {
    try {
        process.loadEnvFile();
    } catch {
        // ignore if .env is missing or already loaded
    }
}

export const ENV = {
    PORT: process.env.PORT || 8000,
    MONGO_URI: process.env.MONGO_URI || "mongodb://127.0.0.1:27017/jannat",
    JWT_SECRET: process.env.JWT_SECRET || "jannat_secret_key_2026",
    JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "7d",
    BCRYPT_SALT_ROUNDS: parseInt(process.env.BCRYPT_SALT_ROUNDS, 10) || 10
};

export default ENV;
