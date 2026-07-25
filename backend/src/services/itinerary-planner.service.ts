import { randomUUID } from "crypto";

import {
  ADDIS_ABABA_ID,
  Destination,
  DestinationAccess,
  destinations,
  findDestinationById
} from "../data/destinations";
import { findPoisByDestination, Poi, PoiTimeOfDay } from "../data/pois";
import {
  GeneratedItinerary,
  PlannedActivity,
  PlannedDay,
  TripCostBreakdown,
  TripPace,
  TripPreferences
} from "../models/trip.model";

/**
 * Contract every itinerary generator must satisfy. The architecture document plans for a
 * fine-tuned model behind this interface; the rule-based planner below is the current
 * implementation and the reference for what a model's output has to look like.
 */
export interface ItineraryEngine {
  generate(preferences: TripPreferences): GeneratedItinerary;
}

const DAY_START_MINUTES = 8 * 60 + 30;
const DAY_END_MINUTES = 21 * 60;
const ACTIVITY_BUFFER_MINUTES = 30;
const LUNCH_WINDOW = { start: 11 * 60 + 30, end: 14 * 60 + 30 };
const DINNER_START_MINUTES = 18 * 60 + 30;
const LOCAL_TRANSPORT_PER_DAY_USD = 8;

/** Share of the daily budget assumed to be available for entry fees, meals and experiences. */
const ACTIVITY_BUDGET_SHARE = 0.4;

/** Share of the daily budget a traveller can put towards a room. */
const LODGING_BUDGET_SHARE = 0.45;

/** Ascending by nightly rate: the planner books the best room the daily budget covers. */
const LODGING_TIERS = [
  { nightlyUsd: 25, label: "guesthouse" },
  { nightlyUsd: 70, label: "mid-range hotel" },
  { nightlyUsd: 150, label: "high-end lodge" }
] as const;

/**
 * Overland hops that are genuinely quicker and cheaper than routing back through Addis.
 * Anything not listed here is costed as the destination's own access leg.
 */
const ROAD_HOPS: Record<string, DestinationAccess> = {
  "bahir-dar>gondar": {
    mode: "road",
    hours: 3,
    costUsd: 35,
    note: "Sealed road along the lake and up onto the plateau, around three hours."
  },
  "gondar>bahir-dar": {
    mode: "road",
    hours: 3,
    costUsd: 35,
    note: "Sealed road down off the plateau to the lake, around three hours."
  }
};

const ACTIVITIES_PER_PACE: Record<TripPace, number> = {
  [TripPace.RELAXED]: 3,
  [TripPace.BALANCED]: 4,
  [TripPace.PACKED]: 5
};

/** Local time a traveller can realistically start sightseeing after each kind of transfer. */
const TRANSFER_ARRIVAL_MINUTES: Record<DestinationAccess["mode"], number> = {
  hub: 13 * 60,
  flight: 13 * 60,
  road: 12 * 60 + 30,
  "flight+road": 15 * 60,
  "organised-tour": 16 * 60
};

interface SlotTransfer extends DestinationAccess {
  from: Destination;
  /** True for the leg that brings the traveller back to Addis Ababa for their flight home. */
  isReturn: boolean;
}

interface DaySlot {
  destination: Destination;
  transfer: SlotTransfer | null;
  isArrival: boolean;
  isDeparture: boolean;
}

interface DestinationBlock {
  destination: Destination;
  days: number;
}

interface PoiQuery {
  interests: string[];
  clockMinutes: number;
  timeOfDay: PoiTimeOfDay;
  wantMeal: boolean;
  remainingMinutes: number;
  remainingBudget: number;
  allowOverBudget: boolean;
}

/** Earliest an evening-only experience makes sense, and the latest a daytime site is still open. */
const EVENING_OPENS_MINUTES = 17 * 60;
const DAYTIME_CLOSES_MINUTES = 18 * 60;

const formatTime = (minutes: number): string => {
  const hours = Math.floor(minutes / 60) % 24;
  const mins = minutes % 60;
  return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;
};

const roundCurrency = (value: number): number => Math.round(value * 100) / 100;

const addDays = (isoDate: string, days: number): string => {
  const date = new Date(`${isoDate}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
};

export class ItineraryPlanner implements ItineraryEngine {
  generate(preferences: TripPreferences): GeneratedItinerary {
    const notes: string[] = [];
    const blocks = this.selectBlocks(preferences, notes);
    const slots = this.expandToDaySlots(blocks, preferences.duration);

    const dailyBudget = preferences.budget / preferences.duration;
    const lodging = this.resolveLodgingTier(dailyBudget);
    const activityBudgetPerDay = dailyBudget * ACTIVITY_BUDGET_SHARE;

    const usedPoiIds = new Set<string>();
    const days = slots.map((slot, index) =>
      this.buildDay(slot, index + 1, preferences, usedPoiIds, activityBudgetPerDay)
    );

    const costBreakdown = this.estimateCost(days, slots, preferences, lodging.nightlyUsd);
    const destinationNames = this.uniqueDestinationNames(blocks);

    this.addPlanningNotes(notes, {
      preferences,
      blocks,
      days,
      costBreakdown,
      lodgingLabel: lodging.label,
      lodgingRate: lodging.nightlyUsd
    });

    return {
      tripTitle: this.buildTitle(preferences.duration, destinationNames),
      duration: preferences.duration,
      destinations: destinationNames,
      days,
      estimatedCost: costBreakdown.total,
      costBreakdown,
      planningNotes: notes
    };
  }

  /** Chooses which regions the trip covers and how many days each one gets. */
  private selectBlocks(preferences: TripPreferences, notes: string[]): DestinationBlock[] {
    const addis = findDestinationById(ADDIS_ABABA_ID);

    if (!addis) {
      throw new Error("The destination catalogue is missing the Addis Ababa hub.");
    }

    const { duration } = preferences;
    const explicitRequest = preferences.destinations.length > 0;
    const candidates = explicitRequest
      ? this.resolveRequestedDestinations(preferences.destinations)
      : this.autoSelectDestinations(preferences);

    // Every trip is anchored in Addis Ababa because international flights land there.
    const blocks: DestinationBlock[] = [{ destination: addis, days: 1 }];
    const reserveDeparture = duration >= 5 ? 1 : 0;
    let pool = duration - 1 - reserveDeparture;

    // A route that changes region more often than roughly every three days spends the trip in transit.
    const maxRegions = Math.max(1, Math.floor(duration / 3));
    let regionsUsed = 0;

    for (const candidate of candidates) {
      if (pool <= 0) {
        break;
      }

      if (regionsUsed >= maxRegions) {
        notes.push(
          `A ${duration}-day trip realistically covers ${maxRegions} region${maxRegions === 1 ? "" : "s"} outside Addis Ababa, so the route stops there rather than adding another transfer.`
        );
        break;
      }

      if (pool < candidate.minDays) {
        notes.push(
          `${candidate.name} needs at least ${candidate.minDays} days on the ground once the ${candidate.access.hours}-hour transfer is counted, and this ${duration}-day plan cannot fit that.`
        );
        continue;
      }

      if (candidate.advisory) {
        notes.push(`${candidate.name}: ${candidate.advisory}`);
      }

      const take = Math.min(candidate.idealDays, pool);
      blocks.push({ destination: candidate, days: take });
      pool -= take;
      regionsUsed += 1;
    }

    // Spare days go one at a time to the regions already chosen, then back to Addis. Padding a
    // small town with days it cannot fill produces a worse trip than a longer stay in the capital.
    if (pool > 0) {
      for (const block of blocks.slice(1)) {
        if (pool <= 0) {
          break;
        }

        const ceiling = Math.min(
          block.destination.idealDays + 1,
          this.contentCapacityDays(block.destination)
        );

        if (!block.destination.dayTripFromAddis && block.days < ceiling) {
          block.days += 1;
          pool -= 1;
        }
      }

      blocks[0].days += pool;
    }

    if (reserveDeparture) {
      blocks.push({ destination: addis, days: 1 });
    }

    return this.mergeAdjacentBlocks(blocks);
  }

  private resolveRequestedDestinations(requested: string[]): Destination[] {
    const resolved: Destination[] = [];

    for (const id of requested) {
      const destination = findDestinationById(id);

      if (destination && destination.id !== ADDIS_ABABA_ID && !resolved.includes(destination)) {
        resolved.push(destination);
      }
    }

    return resolved;
  }

  private autoSelectDestinations(preferences: TripPreferences): Destination[] {
    const { interests, duration } = preferences;

    // Two days is a city trip. Spending one of them on a five-hour return drive is a worse
    // use of the time than staying in Addis, so day trips have to be asked for by name.
    if (duration <= 2) {
      return [];
    }

    return destinations
      .filter((destination) => destination.id !== ADDIS_ABABA_ID)
      .filter((destination) => !destination.advisory)
      .map((destination) => ({
        destination,
        score: this.scoreDestination(destination, interests, duration)
      }))
      .filter((entry) => interests.length === 0 || entry.score > 0)
      .sort((a, b) => b.score - a.score || a.destination.minDays - b.destination.minDays)
      .map((entry) => entry.destination);
  }

  private scoreDestination(
    destination: Destination,
    interests: string[],
    duration: number
  ): number {
    const overlap =
      interests.length === 0
        ? 1
        : destination.interests.filter((interest) => interests.includes(interest)).length;

    // Short trips reward places you can reach and return from in a day; longer trips reward
    // places worth the flight.
    const shapeBonus =
      duration >= 4 ? destination.idealDays * 2 : destination.dayTripFromAddis ? 6 : -6;

    return overlap * 10 + shapeBonus;
  }

  /**
   * How many days a place can fill before the plan starts padding. Stretching a two-day town
   * across four days produces empty afternoons, which reads as a broken itinerary.
   */
  private contentCapacityDays(destination: Destination): number {
    const poiCount = findPoisByDestination(destination.id).length;
    return Math.max(destination.minDays, Math.ceil(poiCount / 3));
  }

  private mergeAdjacentBlocks(blocks: DestinationBlock[]): DestinationBlock[] {
    return blocks.reduce<DestinationBlock[]>((merged, block) => {
      const previous = merged[merged.length - 1];

      if (previous && previous.destination.id === block.destination.id) {
        previous.days += block.days;
        return merged;
      }

      merged.push({ ...block });
      return merged;
    }, []);
  }

  private expandToDaySlots(blocks: DestinationBlock[], duration: number): DaySlot[] {
    const slots: DaySlot[] = [];
    let previous: Destination | null = null;

    for (const block of blocks) {
      for (let dayIndex = 0; dayIndex < block.days; dayIndex += 1) {
        const transfer =
          dayIndex === 0 && previous ? this.resolveTransfer(previous, block.destination) : null;

        slots.push({
          destination: block.destination,
          transfer,
          isArrival: slots.length === 0,
          isDeparture: false
        });
      }

      previous = block.destination;
    }

    const lastSlot = slots[slots.length - 1];

    if (lastSlot && duration >= 5 && lastSlot.destination.id === ADDIS_ABABA_ID) {
      lastSlot.isDeparture = true;
    }

    return slots;
  }

  /**
   * Costs a leg between two places. Destinations reached through a hub (the Simiens through
   * Gondar) carry the hub's leg as well whenever the traveller is not already standing in it,
   * which is what makes the journey home cost more than the last hop.
   */
  private resolveTransfer(from: Destination, to: Destination): SlotTransfer {
    if (to.id === ADDIS_ABABA_ID) {
      const homeward = this.legFromAddis(from);

      return {
        ...homeward,
        note: this.describeReturnLeg(from),
        from,
        isReturn: true
      };
    }

    const roadHop = ROAD_HOPS[`${from.id}>${to.id}`];

    if (roadHop) {
      return { ...roadHop, from, isReturn: false };
    }

    const hub = to.access.via ? findDestinationById(to.access.via) : undefined;

    if (hub && hub.id !== from.id) {
      return {
        mode: to.access.mode,
        hours: roundCurrency(to.access.hours + hub.access.hours),
        costUsd: roundCurrency(to.access.costUsd + hub.access.costUsd),
        note: `Routed through ${hub.name}. ${to.access.note}`,
        from,
        isReturn: false
      };
    }

    // The catalogue describes how to reach a place from Addis Ababa, so that note would point
    // the wrong way here. Between two regions, the connection is normally through the capital.
    if (from.id !== ADDIS_ABABA_ID) {
      return {
        ...to.access,
        note: `Flights between ${from.name} and ${to.name} normally connect through Addis Ababa, so allow most of the day.`,
        from,
        isReturn: false
      };
    }

    return { ...to.access, from, isReturn: false };
  }

  private describeReturnLeg(from: Destination): string {
    const hub = from.access.via ? findDestinationById(from.access.via) : undefined;

    if (hub) {
      return `Road back to ${hub.name}, then a domestic flight on to Addis Ababa.`;
    }

    switch (from.access.mode) {
      case "road":
        return "Road transfer back to Addis Ababa.";
      case "flight+road":
        return "Road transfer to the airport, then a domestic flight back to Addis Ababa.";
      case "organised-tour":
        return "The tour returns you to its departure city, with an onward flight to Addis Ababa.";
      default:
        return "Domestic flight back to Addis Ababa.";
    }
  }

  /** What it costs to move between Addis Ababa and a destination, including any hub leg. */
  private legFromAddis(destination: Destination): DestinationAccess {
    const hub = destination.access.via ? findDestinationById(destination.access.via) : undefined;

    if (!hub) {
      return destination.access;
    }

    return {
      mode: hub.access.mode,
      hours: roundCurrency(destination.access.hours + hub.access.hours),
      costUsd: roundCurrency(destination.access.costUsd + hub.access.costUsd),
      note: `${destination.access.note} ${hub.name} is the connecting point.`
    };
  }

  private buildDay(
    slot: DaySlot,
    dayNumber: number,
    preferences: TripPreferences,
    usedPoiIds: Set<string>,
    activityBudget: number
  ): PlannedDay {
    const startMinutes = slot.transfer
      ? this.transferArrivalMinutes(slot.transfer)
      : slot.isArrival
        ? 14 * 60
        : DAY_START_MINUTES;

    // Long-haul flights out of Bole leave late at night, so the final day keeps an afternoon
    // and an early dinner before the airport run.
    const endMinutes = slot.isDeparture ? 18 * 60 + 30 : DAY_END_MINUTES;
    const activities = this.buildActivities({
      slot,
      preferences,
      usedPoiIds,
      activityBudget,
      startMinutes,
      endMinutes
    });

    return {
      day: dayNumber,
      date: preferences.startDate ? addDays(preferences.startDate, dayNumber - 1) : null,
      city: slot.destination.name,
      summary: this.buildDaySummary(slot, activities),
      transferNote: this.buildTransferNote(slot),
      activities,
      estimatedCost: roundCurrency(
        activities.reduce((total, activity) => total + activity.estimatedCost, 0)
      )
    };
  }

  private buildActivities(input: {
    slot: DaySlot;
    preferences: TripPreferences;
    usedPoiIds: Set<string>;
    activityBudget: number;
    startMinutes: number;
    endMinutes: number;
  }): PlannedActivity[] {
    const { slot, preferences, usedPoiIds, activityBudget, startMinutes, endMinutes } = input;
    const pool = findPoisByDestination(slot.destination.id);
    // A travel day is not a full day, however energetic the traveller says they are.
    const maxActivities = slot.transfer
      ? Math.min(ACTIVITIES_PER_PACE[preferences.pace], 3)
      : ACTIVITIES_PER_PACE[preferences.pace];

    const activities: PlannedActivity[] = [];
    let clock = startMinutes;
    let spent = 0;
    let hadLunch = false;
    let hadDinner = false;

    while (activities.length < maxActivities && clock < endMinutes - 45) {
      const timeOfDay: PoiTimeOfDay =
        clock < 12 * 60 ? "morning" : clock < 17 * 60 + 30 ? "afternoon" : "evening";
      const wantMeal =
        (!hadLunch && clock >= LUNCH_WINDOW.start && clock <= LUNCH_WINDOW.end) ||
        (!hadDinner && clock >= DINNER_START_MINUTES);

      const poi = this.pickPoi(pool, usedPoiIds, {
        interests: preferences.interests,
        clockMinutes: clock,
        timeOfDay,
        wantMeal,
        remainingMinutes: endMinutes - clock,
        remainingBudget: activityBudget - spent,
        allowOverBudget: activities.length === 0
      });

      if (!poi) {
        // Nothing is available right now, but an evening-only experience may still be ahead.
        // Skip the dead hours rather than ending the day at four in the afternoon.
        const nextOpening = this.nextOpeningMinutes(pool, usedPoiIds, clock, endMinutes);

        if (nextOpening === null) {
          break;
        }

        clock = nextOpening;
        continue;
      }

      usedPoiIds.add(poi.id);
      activities.push({
        id: randomUUID(),
        poiId: poi.id,
        time: formatTime(clock),
        title: poi.name,
        description: poi.description,
        location: poi.city,
        category: poi.category,
        durationMinutes: poi.durationMinutes,
        estimatedCost: roundCurrency(poi.entryFeeUsd)
      });

      if (poi.slot === "meal") {
        if (clock >= DINNER_START_MINUTES) {
          hadDinner = true;
        } else {
          hadLunch = true;
        }
      }

      clock += poi.durationMinutes + ACTIVITY_BUFFER_MINUTES;
      spent += poi.entryFeeUsd;
    }

    if (activities.length === 0) {
      activities.push(this.buildOpenTimeActivity(slot, startMinutes));
    }

    return activities;
  }

  /** The next clock time worth waiting for, or null when the day has nothing left to offer. */
  private nextOpeningMinutes(
    pool: Poi[],
    usedPoiIds: Set<string>,
    clock: number,
    endMinutes: number
  ): number | null {
    if (clock >= EVENING_OPENS_MINUTES) {
      return null;
    }

    const hasEveningOption = pool.some(
      (poi) =>
        !usedPoiIds.has(poi.id) &&
        poi.bestTime === "evening" &&
        poi.durationMinutes + ACTIVITY_BUFFER_MINUTES <= endMinutes - EVENING_OPENS_MINUTES
    );

    return hasEveningOption ? EVENING_OPENS_MINUTES : null;
  }

  private pickPoi(pool: Poi[], usedPoiIds: Set<string>, query: PoiQuery): Poi | null {
    // A hyena feeding at one in the afternoon, or a museum at eight in the evening, is not a
    // scheduling preference to be traded off. Opening hours are a hard filter.
    const isOpen = (poi: Poi): boolean => {
      if (poi.bestTime === "evening") {
        return query.clockMinutes >= EVENING_OPENS_MINUTES;
      }

      if (poi.bestTime === "any") {
        return true;
      }

      return query.clockMinutes <= DAYTIME_CLOSES_MINUTES;
    };

    const fits = (poi: Poi): boolean =>
      !usedPoiIds.has(poi.id) &&
      isOpen(poi) &&
      poi.durationMinutes + ACTIVITY_BUFFER_MINUTES <= query.remainingMinutes;

    const withinBudget = (poi: Poi): boolean =>
      poi.entryFeeUsd <= Math.max(query.remainingBudget, 0);

    let eligible = pool.filter((poi) => fits(poi) && withinBudget(poi));

    // A day with nothing in it helps nobody. When the budget blocks every option, keep the
    // cheapest one and let the cost notes explain the overrun.
    if (eligible.length === 0 && query.allowOverBudget) {
      eligible = pool.filter(fits);
    }

    if (eligible.length === 0) {
      return null;
    }

    const preferred = eligible.filter((poi) =>
      query.wantMeal ? poi.slot === "meal" : poi.slot !== "meal"
    );
    const ranked = (preferred.length > 0 ? preferred : eligible)
      .map((poi) => ({ poi, score: this.scorePoi(poi, query) }))
      .sort((a, b) => b.score - a.score || a.poi.entryFeeUsd - b.poi.entryFeeUsd);

    return ranked[0]?.poi ?? null;
  }

  private scorePoi(poi: Poi, query: PoiQuery): number {
    let score = 0;

    if (query.interests.length === 0) {
      score += 5;
    } else {
      score += poi.interests.filter((interest) => query.interests.includes(interest)).length * 10;
    }

    if (poi.bestTime === query.timeOfDay) {
      score += 4;
    } else if (poi.bestTime === "any") {
      score += 2;
    } else {
      score -= 3;
    }

    return score;
  }

  private buildOpenTimeActivity(slot: DaySlot, startMinutes: number): PlannedActivity {
    const departure = {
      title: `Open afternoon in ${slot.destination.name} before the airport`,
      description:
        "Deliberately unscheduled. Use it for gifts at Shiro Meda, a last coffee, or a shower and a rest at a day-use hotel room. Leave for Bole about three hours before an international departure."
    };

    const spare = {
      title: `Open time in ${slot.destination.name}`,
      description:
        "Unscheduled time to go back to what you enjoyed most, rest, or add something locally with your guide or host."
    };

    const { title, description } = slot.isDeparture ? departure : spare;

    return {
      id: randomUUID(),
      poiId: null,
      time: formatTime(Math.max(startMinutes, DAY_START_MINUTES)),
      title,
      description,
      location: slot.destination.name,
      category: "free-time",
      durationMinutes: 180,
      estimatedCost: 0
    };
  }

  private buildDaySummary(slot: DaySlot, activities: PlannedActivity[]): string {
    const highlights = activities.slice(0, 2).map((activity) => activity.title);

    if (slot.isArrival) {
      return `Arrive in ${slot.destination.name}, clear the airport and start gently${highlights.length > 0 ? ` with ${highlights[0]}` : ""}.`;
    }

    if (slot.isDeparture) {
      return `Final hours in ${slot.destination.name} before your flight home.`;
    }

    if (slot.transfer) {
      return `Travel to ${slot.destination.name}${highlights.length > 0 ? `, then ${highlights[0]}` : ""}.`;
    }

    if (highlights.length === 0) {
      return `A day in ${slot.destination.name}.`;
    }

    return `${slot.destination.name}: ${highlights.join(", then ")}.`;
  }

  private buildTransferNote(slot: DaySlot): string | null {
    if (slot.isArrival) {
      return "International arrivals land at Bole International Airport. Allow time for the visa desk, baggage and the drive into the city.";
    }

    if (!slot.transfer) {
      return null;
    }

    const { from, hours, note } = slot.transfer;
    return `${from.name} to ${slot.destination.name}, roughly ${hours} hours door to door. ${note}`;
  }

  private transferArrivalMinutes(transfer: SlotTransfer): number {
    if (transfer.isReturn) {
      return transfer.hours >= 4 ? 15 * 60 : 13 * 60;
    }

    return TRANSFER_ARRIVAL_MINUTES[transfer.mode];
  }

  private resolveLodgingTier(dailyBudget: number): { nightlyUsd: number; label: string } {
    const lodgingBudget = dailyBudget * LODGING_BUDGET_SHARE;
    const affordable = LODGING_TIERS.filter((tier) => tier.nightlyUsd <= lodgingBudget);
    const tier = affordable[affordable.length - 1] ?? LODGING_TIERS[0];

    return { nightlyUsd: tier.nightlyUsd, label: tier.label };
  }

  private estimateCost(
    days: PlannedDay[],
    slots: DaySlot[],
    preferences: TripPreferences,
    nightlyRate: number
  ): TripCostBreakdown {
    const activities = days.reduce((total, day) => total + day.estimatedCost, 0);
    const nights = Math.max(preferences.duration - 1, 0);
    const lodging = nights * nightlyRate;
    const transfers = slots.reduce((total, slot) => total + (slot.transfer?.costUsd ?? 0), 0);
    const transport = transfers + preferences.duration * LOCAL_TRANSPORT_PER_DAY_USD;

    return {
      activities: roundCurrency(activities),
      lodging: roundCurrency(lodging),
      transport: roundCurrency(transport),
      total: roundCurrency(activities + lodging + transport),
      currency: "USD",
      perTraveler: true
    };
  }

  private addPlanningNotes(
    notes: string[],
    context: {
      preferences: TripPreferences;
      blocks: DestinationBlock[];
      days: PlannedDay[];
      costBreakdown: TripCostBreakdown;
      lodgingLabel: string;
      lodgingRate: number;
    }
  ): void {
    const { preferences, blocks, costBreakdown, lodgingLabel, lodgingRate } = context;

    notes.push(
      `Costs are planning estimates for one traveller, not quoted prices. Lodging assumes ${lodgingLabel} rooms at about $${lodgingRate} per night.`
    );

    if (costBreakdown.total > preferences.budget) {
      const gap = roundCurrency(costBreakdown.total - preferences.budget);
      notes.push(
        `The plan estimates $${costBreakdown.total} against your $${preferences.budget} budget, about $${gap} over. Travelling by road instead of flying, or dropping the last region, closes most of that gap.`
      );
    } else if (costBreakdown.total < preferences.budget * 0.65) {
      notes.push(
        `The plan estimates $${costBreakdown.total} against your $${preferences.budget} budget, so there is room to upgrade lodging or add a guided day.`
      );
    }

    const guided = blocks.filter((block) => block.destination.requiresGuide);

    for (const block of guided) {
      notes.push(
        `${block.destination.name} cannot be done independently. Budget for a licensed guide, and for the Simien and Danakil areas an official scout or escorted convoy as well.`
      );
    }

    const unmatchedInterests = preferences.interests.filter(
      (interest) => !blocks.some((block) => block.destination.interests.includes(interest))
    );

    if (unmatchedInterests.length > 0) {
      notes.push(
        `This route does not cover ${unmatchedInterests.join(", ")} particularly well. Naming a destination directly, or allowing more days, gives the planner more to work with.`
      );
    }

    if (preferences.duration >= 5) {
      notes.push(
        "The last day flies back to Addis Ababa and keeps the afternoon free, because most long-haul departures from Bole leave late at night. Book that domestic leg in the morning so a delay does not put your international flight at risk."
      );
    }
  }

  private uniqueDestinationNames(blocks: DestinationBlock[]): string[] {
    return [...new Set(blocks.map((block) => block.destination.name))];
  }

  private buildTitle(duration: number, destinationNames: string[]): string {
    const highlights = destinationNames.filter((name) => name !== "Addis Ababa");

    if (highlights.length === 0) {
      return `${duration} day${duration === 1 ? "" : "s"} in Addis Ababa`;
    }

    if (highlights.length === 1) {
      return `${duration}-day Addis Ababa and ${highlights[0]} route`;
    }

    if (highlights.length === 2) {
      return `${duration}-day ${highlights[0]} and ${highlights[1]} route`;
    }

    return `${duration}-day ${highlights[0]} to ${highlights[highlights.length - 1]} route`;
  }
}

export const itineraryPlanner = new ItineraryPlanner();
