import { createApp } from "./app.js";
import { connectDb } from "./config/db.js";
import { env } from "./config/env.js";

async function start() {
  env.jwtSecret;
  await connectDb();
  const app = createApp();
  app.listen(env.port, () => {
    // Startup confirmation for local runs only
    process.stdout.write(`SlotDesk API listening on port ${env.port}\n`);
  });
}

start().catch((err) => {
  process.stderr.write(`${err.message}\n`);
  process.exit(1);
});
