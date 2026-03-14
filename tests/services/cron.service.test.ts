import { CronService } from "../../src/services/cron.service"
import { UserModel } from "../../src/models/user.model"
import { TimezoneUtil } from "../../src/utils/timezone.util"

jest.mock("../../src/models/user.model")
jest.mock("../../src/utils/timezone.util")

describe("CronService", () => {
  let cronService: CronService

  beforeEach(() => {
    cronService = new CronService()
    jest.clearAllMocks()
  })

  it("should send a birthday message to users in timezones where it is exactly 9 AM", async () => {
    // Mock the distinct timezones
    ;(UserModel.distinct as jest.Mock).mockResolvedValue([
      "America/New_York",
      "Europe/London",
    ])

    // For NY, it's 9 AM and their birthday
    ;(TimezoneUtil.isTimeToSendBirthdayMessage as jest.Mock).mockImplementation(
      (tz) => {
        if (tz === "America/New_York") {
          return { shouldSend: true, currentMonth: 11, currentDay: 1 }
        }
        return { shouldSend: false, currentMonth: 11, currentDay: 1 }
      },
    )

    const mockNYUser = {
      name: "John Doe",
      email: "john@example.com",
      birthday: new Date("1990-11-01T00:00:00.000Z"),
      timezone: "America/New_York",
    }

    // When querying NY users, return John Doe
    ;(UserModel.find as jest.Mock).mockImplementation(({ timezone }) => {
      if (timezone === "America/New_York") {
        return Promise.resolve([mockNYUser])
      }
      return Promise.resolve([])
    })

    // We can spy on console.log
    const consoleSpy = jest.spyOn(console, "log").mockImplementation()

    await cronService.processBirthdaysAndSchedules()

    // The first console.log is the "Running cron job" message
    // The second should be the email simulation
    expect(consoleSpy).toHaveBeenCalledWith(
      expect.stringContaining(
        "[EMAIL SIMULATION] To: john@example.com | Subject: Happy Birthday! | Body: Hey, John Doe it's your birthday",
      ),
    )

    consoleSpy.mockRestore()
  })
})
