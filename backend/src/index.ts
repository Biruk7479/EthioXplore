import { createApp } from "./app";
import { env } from "./config/env";
import { seedDemoData } from "./services/demo-seed.service";

const app = createApp();

// Demo hotels and events are written before the port opens so the first request already has data.
seedDemoData()
  .catch((error) => {
    console.error("Could not seed demo data:", error);
  })
  .finally(() => {
    app.listen(env.port, () => {
      console.log(`EthioXplore API is running on port ${env.port}`);
    });
  });
