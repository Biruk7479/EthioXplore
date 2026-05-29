import { Router } from "express";

import { guideController } from "../controllers/guide.controller";

export const guideRouter = Router();

guideRouter.get("/", guideController.listGuides);
