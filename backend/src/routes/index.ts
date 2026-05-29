import { Router } from "express";

import { authRouter } from "./auth.routes";
import { bookingRouter } from "./booking.routes";
import { guideRouter } from "./guide.routes";
import { healthRouter } from "./health.routes";
import { poiRouter } from "./poi.routes";

export const apiRouter = Router();

apiRouter.use("/auth", authRouter);
apiRouter.use("/bookings", bookingRouter);
apiRouter.use("/guides", guideRouter);
apiRouter.use("/health", healthRouter);
apiRouter.use("/pois", poiRouter);
