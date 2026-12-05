import "dotenv/config";

export const env = {
  port: Number(process.env.PORT) || 3333,
  jwtSecret: process.env.JWT_SECRET as string,
  frontUrl: process.env.FRONT_URL as string,
  adminEmail: (process.env.ADMIN_EMAIL || "admin@cinematica.com").toLowerCase(),
  db: {
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT) || 5432,
    database: process.env.DB_NAME || "cinematica",
    admin: {
      user: process.env.DB_ADMIN_USER as string,
      password: process.env.DB_ADMIN_PASSWORD as string,
    },
    reader: {
      user: process.env.DB_READER_USER as string,
      password: process.env.DB_READER_PASSWORD as string,
    },
  },
};

if (!env.jwtSecret) {
  throw new Error("JWT_SECRET não definido no .env");
}