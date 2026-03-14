import { UserRepository } from "../repositories/user.repository"
import { IUser } from "../models/user.model"
import { DateTime } from "luxon"

export class UserService {
  private userRepository: UserRepository

  constructor() {
    this.userRepository = new UserRepository()
  }

  async createUser(data: {
    name: string
    email: string
    birthday: string
    timezone: string
  }): Promise<IUser> {
    // Validate timezone
    const dt = DateTime.local().setZone(data.timezone)
    if (!dt.isValid) {
      throw new Error(`Invalid timezone: ${data.timezone}`)
    }

    // Convert birthday string to Date object
    const birthdayDate = new Date(data.birthday)
    if (isNaN(birthdayDate.getTime())) {
      throw new Error("Invalid birthday date format")
    }

    // Check if email already exists
    const existingUser = await this.userRepository.findByEmail(data.email)
    if (existingUser) {
      throw new Error("Email already exists")
    }

    return this.userRepository.create({
      name: data.name,
      email: data.email,
      birthday: birthdayDate,
      timezone: data.timezone,
    })
  }

  async getUser(id: string): Promise<IUser | null> {
    const user = await this.userRepository.findById(id)
    if (!user) throw new Error("User not found")
    return user
  }

  async deleteUser(id: string): Promise<IUser> {
    const user = await this.userRepository.findById(id)
    if (!user) throw new Error("User not found")
    const deletedUser = await this.userRepository.delete(id)
    if (!deletedUser) throw new Error("Failed to delete user")
    return deletedUser
  }

  async updateUser(
    id: string,
    data: Partial<{
      name: string
      email: string
      birthday: string
      timezone: string
    }>,
  ): Promise<IUser> {
    const user = await this.userRepository.findById(id)
    if (!user) throw new Error("User not found")

    const updateData: Partial<IUser> = {}
    if (data.name) updateData.name = data.name
    if (data.email) {
      const existingUser = await this.userRepository.findByEmail(data.email)
      if (existingUser && existingUser._id.toString() !== id) {
        throw new Error("Email already exists")
      }
      updateData.email = data.email
    }

    if (data.timezone) {
      if (!DateTime.local().setZone(data.timezone).isValid) {
        throw new Error(`Invalid timezone: ${data.timezone}`)
      }
      updateData.timezone = data.timezone
    }

    if (data.birthday) {
      const birthdayDate = new Date(data.birthday)
      if (isNaN(birthdayDate.getTime())) {
        throw new Error("Invalid birthday date format")
      }
      updateData.birthday = birthdayDate
    }

    const updatedUser = await this.userRepository.update(id, updateData)
    if (!updatedUser) throw new Error("Failed to update user")
    return updatedUser
  }
}
