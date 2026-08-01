import { AuthenticatedRequest } from "../middleware/auth.middleware";
import { Actor } from "../services/hotel.service";
import { HttpError } from "./http-error";

/** The signed-in account behind a request, for services that check ownership. */
export const requireActor = (req: AuthenticatedRequest): Actor => {
  if (!req.auth) {
    throw new HttpError("Authentication is required.", 401);
  }

  return { id: req.auth.sub, role: req.auth.role };
};
