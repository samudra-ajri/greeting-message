import { DateTime } from "luxon"

export class TimezoneUtil {
  /**
   * Checks if it is exactly 9:00 AM hour for a given timezone.
   * Also returns the local date details to help query birthdays.
   */
  static isTimeToSendBirthdayMessage(
    timezone: string,
    nowUtc: Date = new Date(),
  ): {
    shouldSend: boolean
    currentMonth: number
    currentDay: number
    currentYear: number
  } {
    const localTime = DateTime.fromJSDate(nowUtc).setZone(timezone)

    if (!localTime.isValid) {
      throw new Error(`Invalid timezone: ${timezone}`)
    }

    return {
      shouldSend: localTime.hour === 9, // Exactly 9 a.m.
      currentMonth: localTime.month,
      currentDay: localTime.day,
      currentYear: localTime.year,
    }
  }
}
