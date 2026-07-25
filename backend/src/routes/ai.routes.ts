import { Router } from "express";

import { tripController } from "../controllers/trip.controller";
import { authenticateRequest } from "../middleware/auth.middleware";

export const aiRouter = Router();

// The trip architecture document names this the primary planning endpoint.
// POST /api/v1/trips/plan is the same handler under the trips resource.
aiRouter.post("/plan-trip", authenticateRequest, tripController.planTrip);
