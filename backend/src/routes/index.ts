import { Router } from "express";

import { aiRouter } from "./ai.routes";
import { authRouter } from "./auth.routes";
import { bookingRouter } from "./booking.routes";
import { destinationRouter } from "./destination.routes";
import { eventRouter } from "./event.routes";
import { guideRouter } from "./guide.routes";
import { healthRouter } from "./health.routes";
import { hotelRouter } from "./hotel.routes";
import { poiRouter } from "./poi.routes";
import { tripRouter } from "./trip.routes";

export const apiRouter = Router();

apiRouter.use("/ai", aiRouter);
apiRouter.use("/auth", authRouter);
apiRouter.use("/bookings", bookingRouter);
apiRouter.use("/destinations", destinationRouter);
apiRouter.use("/events", eventRouter);
apiRouter.use("/guides", guideRouter);
apiRouter.use("/health", healthRouter);
apiRouter.use("/hotels", hotelRouter);
apiRouter.use("/pois", poiRouter);
apiRouter.use("/trips", tripRouter);
