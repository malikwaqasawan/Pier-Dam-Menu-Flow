import { z } from "zod";

const serverSchema = z.object({
  SQUARE_ACCESS_TOKEN: z.string().min(1, "SQUARE_ACCESS_TOKEN is required"),
  SQUARE_ENVIRONMENT: z.enum(["sandbox", "production"]).default("sandbox"),
});

function parseServerEnv() {
  const parsed = serverSchema.safeParse({
    SQUARE_ACCESS_TOKEN: process.env.SQUARE_ACCESS_TOKEN,
    SQUARE_ENVIRONMENT: process.env.SQUARE_ENVIRONMENT ?? "sandbox",
  });

  if (!parsed.success) {
    const message = parsed.error.issues.map((i) => i.message).join("; ");
    throw new Error(`Invalid server environment: ${message}`);
  }

  // Take-home is sandbox-only; production would be a foot-gun for reviewers.
  if (parsed.data.SQUARE_ENVIRONMENT !== "sandbox") {
    throw new Error("Only sandbox Square environment is supported for this app");
  }

  return parsed.data;
}

export type ServerEnv = z.infer<typeof serverSchema>;

let cached: ServerEnv | null = null;

export function getServerEnv(): ServerEnv {
  if (!cached) {
    cached = parseServerEnv();
  }
  return cached;
}
