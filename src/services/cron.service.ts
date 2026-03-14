import { UserModel } from "../models/user.model"
import { TimezoneUtil } from "../utils/timezone.util"

export class CronService {
  async processBirthdaysAndSchedules() {
    console.log(`Running cron job at UTC: ${new Date().toISOString()}`)

    try {
      // Get all distinct timezones from our users
      const uniqueTimezones = await UserModel.distinct("timezone")
      const now = new Date()

      for (const timezone of uniqueTimezones) {
        try {
          const { shouldSend, currentMonth, currentDay } =
            TimezoneUtil.isTimeToSendBirthdayMessage(timezone, now)

          if (shouldSend) {
            // Find users in this timezone whose birthday month and day match today
            const users = await UserModel.find({ timezone })

            const usersToGreet = users.filter((user) => {
              const birthdayDate = new Date(user.birthday)
              return (
                birthdayDate.getUTCMonth() + 1 === currentMonth &&
                birthdayDate.getUTCDate() === currentDay
              )
            })

            for (const user of usersToGreet) {
              const message = `Hey, ${user.name} it's your birthday`
              console.log(
                `[EMAIL SIMULATION] To: ${user.email} | Subject: Happy Birthday! | Body: ${message}`,
              )
            }
          }
        } catch (error: any) {
          console.warn(`Error processing timezone ${timezone}:`, error.message)
        }
      }
    } catch (error: any) {
      console.error("Error fetching timezones:", error.message)
    }
  }
}
