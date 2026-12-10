import "dotenv/config";
import z from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().trim().min(1),
  PORT: z.number().int().default(3000),
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("Invalid environment variables:", parsed.error.issues);
  process.exit(1);
}

export const env = parsed.data;
