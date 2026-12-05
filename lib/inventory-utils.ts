import type { Batch } from "@/lib/mock-data"

export type EffectiveBatchStatus =
     | "active"
     | "near-expiry"
     | "expired"
     | "empty"

const NEAR_EXPIRY_DAYS = 60

// convert a date to a UTC date-only value to prevent timezone differences from changing expiry calculations
function toUtcDate(date: Date): Date {
     return new Date(
          Date.UTC(
               date.getUTCFullYear(),
               date.getUTCMonth(),
               date.getUTCDate()
          )
     )
}

// calculate the number of days until a batch expires and returns null if the expiry date is invalid
export function getDaysUntilExpiry(
     expiryDate: string,
     today: Date
): number | null {
     const expiry = new Date(`${expiryDate}T00:00:00.000Z`)

     if (Number.isNaN(expiry.getTime())) {
          return null
     }

     const currentDate = toUtcDate(today)
     const expiryDateUtc = toUtcDate(expiry)

     const difference =
          expiryDateUtc.getTime() - currentDate.getTime()

     return Math.floor(difference / (1000 * 60 * 60 * 24))
}

// determine the status of a batch using its quantity, stored status and expiry date
export function getEffectiveBatchStatus(
     batch: Batch,
     today: Date = new Date()
): EffectiveBatchStatus {
     if (batch.quantity <= 0) {
          return "empty"
     }

     if (batch.status === "expired") {
          return "expired"
     }

     const daysUntilExpiry = getDaysUntilExpiry(
          batch.expiryDate,
          today
     )

     // invalid or past expiry dates must not be treated as available
     if (daysUntilExpiry === null || daysUntilExpiry < 0) {
          return "expired"
     }

     if (daysUntilExpiry <= NEAR_EXPIRY_DAYS) {
          return "near-expiry"
     }

     return "active"
}

// return only batches that can contribute to available stock
export function getAvailableBatches(
     batchList: Batch[],
     today: Date = new Date()
): Batch[] {
     return batchList.filter((batch) => {
          const status = getEffectiveBatchStatus(batch, today)

          return status === "active" || status === "near-expiry"
     })
}

// calculate sellable stock from eligible batches only
export function getAvailableStock(
     batchList: Batch[],
     today: Date = new Date()
): number {
     return getAvailableBatches(batchList, today).reduce(
          (total, batch) => total + batch.quantity,
          0
     )
}

// calculate stock that is expired and must not be sold
export function getExpiredStock(
     batchList: Batch[],
     today: Date = new Date()
): number {
     return batchList.reduce((total, batch) => {
          return getEffectiveBatchStatus(batch, today) === "expired"
               ? total + batch.quantity
               : total
     }, 0)
}

// sort batches by earliest expiry date first (FEFO) and returns a new array without changing the original
export function sortBatchesByFEFO(
     batchList: Batch[]
): Batch[] {
     return [...batchList].sort((a, b) => {
          const dateA = new Date(
               `${a.expiryDate}T00:00:00.000Z`
          ).getTime()

          const dateB = new Date(
               `${b.expiryDate}T00:00:00.000Z`
          ).getTime()

          const validA = Number.isNaN(dateA) ? Infinity : dateA
          const validB = Number.isNaN(dateB) ? Infinity : dateB

          return validA - validB
     })
}