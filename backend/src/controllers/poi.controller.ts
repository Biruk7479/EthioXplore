import { Request, Response } from "express";

import { findDestinationById, resolveDestination } from "../data/destinations";
import { findPoiById, Poi, pois } from "../data/pois";
import { asyncHandler } from "../middleware/async-handler.middleware";
import { HttpError } from "../utils/http-error";

const MAX_LIMIT = 100;

const readQueryString = (value: unknown): string | null => {
  if (typeof value !== "string") {
    return null;
  }

  const trimmed = value.trim().toLowerCase();
  return trimmed.length > 0 ? trimmed : null;
};

const matchesSearch = (poi: Poi, search: string): boolean =>
  poi.name.toLowerCase().includes(search) ||
  poi.city.toLowerCase().includes(search) ||
  poi.description.toLowerCase().includes(search);

export const poiController = {
  listPois: asyncHandler(async (req: Request, res: Response) => {
    const destinationQuery = readQueryString(req.query.destination);
    const category = readQueryString(req.query.category);
    const interest = readQueryString(req.query.interest);
    const search = readQueryString(req.query.search);
    const limit = Math.min(Number(req.query.limit) > 0 ? Number(req.query.limit) : MAX_LIMIT, MAX_LIMIT);

    let results = pois;

    if (destinationQuery) {
      const destination = resolveDestination(destinationQuery);

      if (!destination) {
        throw new HttpError(`We do not cover ${destinationQuery} yet.`, 404);
      }

      results = results.filter((poi) => poi.destinationId === destination.id);
    }

    if (category) {
      results = results.filter((poi) => poi.category === category);
    }

    if (interest) {
      results = results.filter((poi) => poi.interests.includes(interest));
    }

    if (search) {
      results = results.filter((poi) => matchesSearch(poi, search));
    }

    res.status(200).json({
      total: results.length,
      pois: results.slice(0, limit)
    });
  }),

  getPoi: asyncHandler(async (req: Request, res: Response) => {
    const poi = findPoiById(req.params.id);

    if (!poi) {
      throw new HttpError("Point of interest not found.", 404);
    }

    res.status(200).json({
      poi,
      destination: findDestinationById(poi.destinationId) ?? null
    });
  })
};
