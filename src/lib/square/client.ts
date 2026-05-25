import "server-only";
import { SquareClient, SquareEnvironment } from "square";
import { getServerEnv } from "@/lib/env";

let client: SquareClient | null = null;

export function getSquareClient(): SquareClient {
  if (!client) {
    const env = getServerEnv();
    client = new SquareClient({
      token: env.SQUARE_ACCESS_TOKEN,
      environment: SquareEnvironment.Sandbox,
    });
  }
  return client;
}
