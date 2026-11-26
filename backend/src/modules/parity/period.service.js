
import { generatePeriodId } from "../../database/models/period.model.js";
import { authRepository } from "../../database/repository/auth.repo.js";
import { betRepo } from "../../database/repository/bet.repo.js";
import { periodRepo } from "../../database/repository/period.repo.js";

export const BET_LOCK_SECONDS = 5;

const EVEN_NUMBERS = new Set(["0", "2", "4", "6", "8"]);
const ODD_NUMBERS = new Set(["1", "3", "5", "7", "9"]);
const GREEN_BASE_NUMBERS = new Set([1, 3, 7, 9]);
const RED_BASE_NUMBERS = new Set([2, 4, 6, 8]);
const inFlightDeclarations = new Map();

/**
 * Rounds a number to 2 decimal places so currency amounts stay clean.
 *
 * @param {number} value - The number to round.
 * @returns {number} The value rounded to 2 decimal places.
 */
const roundCurrency = (value) => Math.round(value * 100) / 100;

/**
 * Builds the full result info (number, color, and Big/Small type) for a winning digit.
 *
 * @param {number|string} number - The winning digit from 0 to 9.
 * @returns {{ number: number, color: string, type: string }} The formatted result details.
 */
export const getResultMetadata = (number) => {
   const num = Number(number);
   const type = num >= 5 ? "Big" : "Small";
   let color = "red";

   if (num === 0) {
      color = "red-violet";
   } else if (num === 5) {
      color = "green-violet";
   } else if (GREEN_BASE_NUMBERS.has(num)) {
      color = "green";
   }

   return {
      number: num,
      color,
      type,
   };
};

/**
 * Calculates how much money a single bet wins for a given winning number.
 *
 * @param {string|number} betOn - What the user bet on (0-9, BIG, SMALL, GREEN, RED, or VIOLET).
 * @param {number} betamount - The amount of money placed on the bet.
 * @param {number|string} number - The winning digit from 0 to 9.
 * @returns {number} The winning payout amount, or 0 if the bet lost.
 */
export const calculateBetPayout = (betOn, betamount, number) => {
   const selection = String(betOn ?? "").trim().toUpperCase();
   const amount = Number(betamount) || 0;
   const num = Number(number);

   if (amount <= 0) return 0;

   if (selection === String(num)) {
      return roundCurrency(amount * 9);
   }
   if (selection === "BIG" && num >= 5) {
      return roundCurrency(amount * 2);
   }
   if (selection === "SMALL" && num <= 4) {
      return roundCurrency(amount * 2);
   }
   if (selection === "GREEN") {
      if (GREEN_BASE_NUMBERS.has(num)) return roundCurrency(amount * 2);
      if (num === 5) return roundCurrency(amount * 1.5);
   }
   if (selection === "RED") {
      if (RED_BASE_NUMBERS.has(num)) return roundCurrency(amount * 2);
      if (num === 0) return roundCurrency(amount * 1.5);
   }
   if (selection === "VIOLET" && (num === 0 || num === 5)) {
      return roundCurrency(amount * 4.5);
   }

   return 0;
};

/**
 * Picks the winning digit (0-9) that gives the lowest total payout across all bets.
 * If multiple digits tie, it picks from odd or even digits to reduce payouts, then chooses randomly.
 *
 * @param {Array<{ betOn: string|number, betamount: number }>} [bets=[]] - All bets placed in the period.
 * @returns {number} The selected winning digit (0 to 9).
 */
export const selectOptimalResultNumber = (bets = []) => {
   const payouts = Array.from({ length: 10 }, (_, num) =>
      roundCurrency(
         bets.reduce(
            (sum, bet) => sum + calculateBetPayout(bet.betOn, bet.betamount, num),
            0
         )
      )
   );

   const minPayout = Math.min(...payouts);
   let candidates = payouts
      .map((payout, num) => ({ num, payout }))
      .filter((entry) => entry.payout === minPayout)
      .map((entry) => entry.num);

   if (candidates.length > 1) {
      let evenBetTotal = 0;
      let oddBetTotal = 0;

      for (const bet of bets) {
         const sel = String(bet.betOn ?? "").trim().toUpperCase();
         const amt = Number(bet.betamount) || 0;
         if (EVEN_NUMBERS.has(sel)) evenBetTotal += amt;
         if (ODD_NUMBERS.has(sel)) oddBetTotal += amt;
      }

      if (evenBetTotal > oddBetTotal) {
         const oddCandidates = candidates.filter((num) => num % 2 === 1);
         if (oddCandidates.length > 0) candidates = oddCandidates;
      } else if (oddBetTotal > evenBetTotal) {
         const evenCandidates = candidates.filter((num) => num % 2 === 0);
         if (evenCandidates.length > 0) candidates = evenCandidates;
      }
   }

   return candidates[Math.floor(Math.random() * candidates.length)];
};

/**
 * Declares the winning result for a period (if not already set) and settles all its pending bets.
 * Prevents duplicate work if the same period is already being settled at the same time.
 *
 * @param {number} periodId - The ID of the period to declare and settle.
 * @returns {Promise<Object|null>} The period document with its result, or null if not found.
 */
export const declarePeriodResult = async (periodId) => {
   if (inFlightDeclarations.has(periodId)) {
      return inFlightDeclarations.get(periodId);
   }

   const task = (async () => {
      const existingPeriod = await periodRepo.getPeriodById(periodId);
      if (!existingPeriod) return null;

      let declaredPeriod = existingPeriod;
      if (!existingPeriod.result) {
         const bets = await betRepo.getBetsByPeriod(periodId);
         const winningNumber = selectOptimalResultNumber(bets);
         const resultPayload = getResultMetadata(winningNumber);

         const updatedPeriod = await periodRepo.declarePeriodResultIfPending(
            periodId,
            resultPayload
         );
         declaredPeriod = updatedPeriod ?? (await periodRepo.getPeriodById(periodId));
      }

      if (!declaredPeriod?.result) return declaredPeriod;

      const periodBets = await betRepo.getBetsByPeriod(periodId);
      const winningNumber = declaredPeriod.result.number;

      for (const bet of periodBets) {
         if (bet.result !== "pending") continue;
         const payout = calculateBetPayout(bet.betOn, bet.betamount, winningNumber);
         const outcome = payout > 0 ? "win" : "loss";
         const settledBet = await betRepo.settlePendingBet(bet._id, outcome, payout);

         if (settledBet && payout > 0) {
            await authRepository.creditUserBalance(bet.user, payout);
         }
      }

      return declaredPeriod;
   })().finally(() => {
      inFlightDeclarations.delete(periodId);
   });

   inFlightDeclarations.set(periodId, task);
   return task;
};

/**
 * Finds all past periods before the given reference period that still need a result
 * or have unsettled bets, and settles them in order from oldest to newest.
 *
 * @param {number} [referencePeriodId] - Any period ID smaller than this is treated as expired.
 * @returns {Promise<void>}
 */
export const settleExpiredPeriods = async (referencePeriodId = generatePeriodId(new Date())) => {
   const undeclaredPeriods = await periodRepo.findUndeclaredExpiredPeriods(referencePeriodId);
   const pendingBetPeriods = await betRepo.findPendingPeriodIdsBefore(referencePeriodId);

   const periodIdsToSettle = Array.from(
      new Set([
         ...undeclaredPeriods.map((period) => period._id),
         ...pendingBetPeriods,
      ])
   ).sort((a, b) => a - b);

   for (const periodId of periodIdsToSettle) {
      await declarePeriodResult(periodId);
   }
};

/**
 * Starts a repeating background timer that settles expired periods right after each new minute starts.
 *
 * @returns {Function} A cleanup function you can call to stop the timer.
 */
export const startPeriodResultScheduler = () => {
   let timerId = null;

   /**
    * Settles any expired periods right now, then schedules itself to run again at the next minute.
    *
    * @returns {Promise<void>}
    */
   const runAndScheduleNext = async () => {
      try {
         await settleExpiredPeriods();
      } catch (err) {
         console.error("Failed to settle expired periods:", err.message);
      }

      const nowMs = Date.now();
      const msUntilNextMinute = 60000 - (nowMs % 60000) + 50;
      timerId = setTimeout(runAndScheduleNext, msUntilNextMinute);
   };

   runAndScheduleNext();

   return () => {
      if (timerId) clearTimeout(timerId);
   };
};

/**
 * Creates a new period record in the database.
 *
 * @returns {Promise<Object>} The newly created period document.
 */
export const handleCreatePeriod = async () => {

   return await periodRepo.createPeriod();
};


/**
 * Settles any expired periods first, then returns the list of periods from the database.
 *
 * @returns {Promise<Array<Object>>} The list of period documents.
 */
export const handleGetPeriod = async () => {
   await settleExpiredPeriods();
   return await periodRepo.getPeriod();
};


/**
 * Settles expired periods, makes sure the current period exists, and returns it
 * along with countdown seconds, lock status, and the current server time.
 *
 * @returns {Promise<Object>} The current period info and timer/lock metadata.
 */
export const handleGetCurrentPeriod = async () => {
   const now = new Date();
   const currentPeriodId = generatePeriodId(now);
   await settleExpiredPeriods(currentPeriodId);
   const period = await periodRepo.ensurePeriod(currentPeriodId);
   const periodObj = typeof period?.toObject === "function" ? period.toObject() : period;
   const remainingSeconds = 60 - now.getSeconds();
   const remainingMs = remainingSeconds * 1000 - now.getMilliseconds();
   const isLocked = remainingSeconds <= BET_LOCK_SECONDS;

   return {
      ...periodObj,
      periodId: periodObj._id,
      remainingSeconds,
      remainingMs,
      lockSeconds: BET_LOCK_SECONDS,
      isLocked,
      serverTime: now.toISOString(),
   };
};