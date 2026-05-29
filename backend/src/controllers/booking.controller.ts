import { Request, Response } from "express";

export const bookingController = {
  createBooking: (_req: Request, res: Response): void => {
    res.status(501).json({
      message: "Booking endpoint is not implemented yet."
    });
  }
};
