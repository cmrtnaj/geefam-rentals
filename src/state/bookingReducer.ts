// The public booking form's state and every change it can go through. Each action matches a
// step of the old page (choosePackage, onQtyEdit, onCalClick, …) and updates the calendar and the
// availability box at the same moments it did.
import { PACKAGES } from '@/data/packages';
import { rangeState, type RangeState } from '@/lib/availability';
import { currentMonth, nextDay, shiftMonth, type MonthView } from '@/lib/dates';
import {
  changePackages,
  EMPTY_QUANTITIES,
  enforcePackageMinimums,
  pickOne,
  requestedQuantities,
  unpickOne,
  type PickedPackages,
  type PriceLine,
  type QuantityText,
} from '@/lib/pricing';
import type { Availability } from '@/types/availability';
import type { StockItem } from '@/types/stock';

/** What the "booking sent" pop-up shows. */
export interface BookingResult {
  confirmed: boolean;
  customerName: string;
  reference: string;
  rentalDate: string;
  returnDate: string;
  deliveryTime: string;
  address: string;
  chairs: number;
  tables6: number;
  tables4: number;
  days: number;
  /** The price box's lines (per day), shown on the receipt. */
  lines: PriceLine[];
  total: number;
}

/** The pop-up: the stock warning, or the result of sending a booking. */
export type BookingDialog = { kind: 'stock-warning' } | { kind: 'result'; result: BookingResult };

export type CalendarMode = 'rental' | 'return';

export interface BookingState {
  picked: PickedPackages;
  /** The last non-empty picks: the hidden "Selected packages" box keeps them, as before. */
  shownPicked: PickedPackages;
  quantities: QuantityText;
  rentalDate: string;
  returnDate: string;
  calendarOpen: boolean;
  /** Which box the calendar is filling. */
  calendarMode: CalendarMode;
  calendarView: MonthView;
  availability: Availability;
  /** The availability box. null until the first check (the page's first wording shows). */
  range: RangeState | null;
  /**
   * After a booking is sent the form clears at once, but the calendar keeps showing the sent
   * request until the availability reload finishes (when the old page redrew it).
   */
  calendarFrozen: { quantities: QuantityText; rentalDate: string; returnDate: string } | null;
  /** Dates the stock warning was last shown for (it isn't repeated for the same dates). */
  warnedFor: string;
  dialog: BookingDialog | null;
  dialogOpen: boolean;
}

export type BookingAction =
  | { type: 'pickPackage'; id: string }
  | { type: 'unpickPackage'; id: string }
  | { type: 'clearPackages' }
  | { type: 'editQuantity'; item: StockItem; value: string }
  | { type: 'commitQuantities' }
  | { type: 'openCalendar'; mode: CalendarMode }
  | { type: 'moveCalendar'; delta: number }
  | { type: 'pickDate'; date: string }
  | { type: 'changeRequest' }
  | { type: 'closeDialog' }
  | { type: 'availabilityLoaded'; availability: Availability | null }
  | { type: 'bookingSent'; result: BookingResult };

export function initialBookingState(): BookingState {
  return {
    picked: {},
    shownPicked: {},
    quantities: EMPTY_QUANTITIES,
    rentalDate: '',
    returnDate: '',
    calendarOpen: false,
    calendarMode: 'rental',
    calendarView: currentMonth(),
    availability: { stock: {}, usage: {} },
    range: null,
    calendarFrozen: null,
    warnedFor: '',
    dialog: null,
    dialogOpen: false,
  };
}

/** Availability box after a check (the old checkRange). */
const checked = (s: BookingState): RangeState =>
  rangeState(s.rentalDate, s.returnDate, requestedQuantities(s.quantities), s.availability);

/** New picks + box values; redraws the calendar and re-checks availability (updatePackages). */
function withPackages(state: BookingState, change: (draft: PickedPackages) => void): BookingState {
  const { picked, quantities } = changePackages(state.picked, state.quantities, change);
  const next: BookingState = {
    ...state,
    picked,
    quantities,
    shownPicked: Object.keys(picked).length ? picked : state.shownPicked,
    calendarFrozen: null,
  };
  return { ...next, range: checked(next) };
}

/** Quantities changed: redraw the calendar and re-check availability (onQtyEdit). */
function withQuantities(state: BookingState, quantities: QuantityText): BookingState {
  const next: BookingState = { ...state, quantities, calendarFrozen: null };
  return { ...next, range: checked(next) };
}

export function bookingReducer(state: BookingState, action: BookingAction): BookingState {
  switch (action.type) {
    case 'pickPackage':
      if (!PACKAGES.some((x) => x.id === action.id)) return state;
      return withPackages(state, pickOne(action.id));

    case 'unpickPackage':
      return withPackages(state, unpickOne(action.id));

    case 'clearPackages': {
      // "Remove all" = start over: no packages and empty boxes
      const next: BookingState = {
        ...state,
        picked: {},
        quantities: EMPTY_QUANTITIES,
        calendarFrozen: null,
      };
      return { ...next, range: checked(next) };
    }

    case 'editQuantity':
      // Packages stay picked; anything typed above what they include is charged as extra
      return withQuantities(state, { ...state.quantities, [action.item]: action.value });

    case 'commitQuantities':
      // When leaving a box, don't let it go below what the picked packages already include
      return withQuantities(state, enforcePackageMinimums(state.quantities, state.picked));

    case 'openCalendar':
      return { ...state, calendarMode: action.mode, calendarOpen: true, calendarFrozen: null };

    case 'moveCalendar':
      return {
        ...state,
        calendarView: shiftMonth(state.calendarView, action.delta),
        calendarFrozen: null,
      };

    case 'pickDate': {
      const next: BookingState =
        state.calendarMode === 'return'
          ? { ...state, returnDate: action.date } // customer wants it longer
          : { ...state, rentalDate: action.date, returnDate: nextDay(action.date) }; // default: return the next day (23 hours)
      const range = checked(next);
      const dates = next.rentalDate + next.returnDate;
      const warn = range === 'conflict' && state.warnedFor !== dates;
      return {
        ...next,
        calendarOpen: false,
        calendarFrozen: null,
        range,
        ...(warn && {
          warnedFor: dates,
          dialog: { kind: 'stock-warning' } as const,
          dialogOpen: true,
        }),
      };
    }

    case 'changeRequest': {
      // "Change my request" on the stock warning: clear the dates and start again
      const next: BookingState = {
        ...state,
        rentalDate: '',
        returnDate: '',
        dialogOpen: false,
        calendarFrozen: null,
      };
      return { ...next, range: checked(next) };
    }

    case 'closeDialog':
      return { ...state, dialogOpen: false };

    case 'availabilityLoaded': {
      const next: BookingState = {
        ...state,
        availability: action.availability ?? state.availability,
        calendarFrozen: null,
      };
      return { ...next, range: checked(next) };
    }

    case 'bookingSent':
      // The form starts fresh; the calendar and availability box catch up when the
      // availability reload that follows finishes.
      return {
        ...state,
        dialog: { kind: 'result', result: action.result },
        dialogOpen: true,
        picked: {},
        quantities: EMPTY_QUANTITIES,
        rentalDate: '',
        returnDate: '',
        calendarFrozen: {
          quantities: state.quantities,
          rentalDate: state.rentalDate,
          returnDate: state.returnDate,
        },
      };
  }
}
