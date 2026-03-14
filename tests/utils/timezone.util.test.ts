import { TimezoneUtil } from "../../src/utils/timezone.util"
import { DateTime } from "luxon"

describe("TimezoneUtil", () => {
  it("should return shouldSend=true when it is exactly 9:00 AM locally in New York", () => {
    // 9:00 AM in New York (EST, UTC-5) would be 14:00 UTC during standard time.
    const mockUtcDate = DateTime.fromObject(
      { year: 2026, month: 11, day: 1, hour: 14, minute: 0 },
      { zone: "utc" },
    ).toJSDate()

    const resultNY = TimezoneUtil.isTimeToSendBirthdayMessage(
      "America/New_York",
      mockUtcDate,
    )

    expect(resultNY.shouldSend).toBe(true)
    expect(resultNY.currentMonth).toBe(11)
    expect(resultNY.currentDay).toBe(1)
    expect(resultNY.currentYear).toBe(2026)
  })

  it("should return shouldSend=false when it is 8:59 AM locally in New York", () => {
    const mockUtcDate = DateTime.fromObject(
      { year: 2026, month: 11, day: 1, hour: 13, minute: 59 },
      { zone: "utc" },
    ).toJSDate()

    const resultNY = TimezoneUtil.isTimeToSendBirthdayMessage(
      "America/New_York",
      mockUtcDate,
    )

    expect(resultNY.shouldSend).toBe(false)
  })

  it("should return shouldSend=false when it is past 9:00 AM (e.g. 11:30 AM) in Melbourne", () => {
    // 11:30 AM in Melbourne is 00:30 UTC of the SAME day.
    const mockUtcDate = DateTime.fromObject(
      { year: 2026, month: 11, day: 1, hour: 0, minute: 30 },
      { zone: "utc" },
    ).toJSDate()

    const resultMelbourne = TimezoneUtil.isTimeToSendBirthdayMessage(
      "Australia/Melbourne",
      mockUtcDate,
    )

    expect(resultMelbourne.shouldSend).toBe(false) // Because it strictly checks hour === 9
    expect(resultMelbourne.currentMonth).toBe(11)
    expect(resultMelbourne.currentDay).toBe(1)
  })

  it("should throw an error for invalid timezones", () => {
    expect(() => {
      TimezoneUtil.isTimeToSendBirthdayMessage("Invalid/Zone")
    }).toThrow("Invalid timezone: Invalid/Zone")
  })
})
