import { createApp } from "./app";
import { env } from "./config/env";
import { seedDemoHotels } from "./services/hotel-seed.service";

const app = createApp();

// Demo hotels are written before the port opens so the first hotel request already has data.
seedDemoHotels()
  .catch((error) => {
    console.error("Could not seed demo hotels:", error);
  })
  .finally(() => {
    app.listen(env.port, () => {
      console.log(`EthioXplore API is running on port ${env.port}`);
    });
  });
