import { Router } from "express";

import { destinationController } from "../controllers/destination.controller";

export const destinationRouter = Router();

destinationRouter.get("/", destinationController.listDestinations);
destinationRouter.get("/:id", destinationController.getDestination);
