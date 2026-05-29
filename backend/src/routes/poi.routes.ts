import { Router } from "express";

import { poiController } from "../controllers/poi.controller";

export const poiRouter = Router();

poiRouter.get("/", poiController.listPois);
