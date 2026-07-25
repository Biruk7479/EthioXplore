import { Router } from "express";

import { tripController } from "../controllers/trip.controller";
import { authenticateRequest } from "../middleware/auth.middleware";

export const tripRouter = Router();

// Registered before "/:id" so the literal paths are not captured as trip ids.
// Recommendations are curated, contain no traveller data, and stay open so the feed works
// before sign-up. Planning is the expensive call, so it needs an account.
tripRouter.get("/recommendations", tripController.listRecommendations);
tripRouter.post("/plan", authenticateRequest, tripController.planTrip);

tripRouter.get("/", authenticateRequest, tripController.listTrips);
tripRouter.post("/", authenticateRequest, tripController.createTrip);
tripRouter.get("/:id", authenticateRequest, tripController.getTrip);
tripRouter.put("/:id", authenticateRequest, tripController.updateTrip);
tripRouter.delete("/:id", authenticateRequest, tripController.deleteTrip);
tripRouter.post("/:id/start", authenticateRequest, tripController.startTrip);
tripRouter.post("/:id/complete", authenticateRequest, tripController.completeTrip);
tripRouter.get("/:id/timeline", authenticateRequest, tripController.getTimeline);
tripRouter.post(
  "/:id/activities/:activityId/check-in",
  authenticateRequest,
  tripController.checkIn
);
