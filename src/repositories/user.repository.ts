import { UserModel, IUser } from "../models/user.model"

export class UserRepository {
  async create(data: Partial<IUser>): Promise<IUser> {
    const user = new UserModel(data)
    return user.save()
  }

  async delete(id: string): Promise<IUser | null> {
    return UserModel.findByIdAndDelete(id)
  }

  async update(id: string, data: Partial<IUser>): Promise<IUser | null> {
    return UserModel.findByIdAndUpdate(id, data, { new: true })
  }

  async findById(id: string): Promise<IUser | null> {
    return UserModel.findById(id)
  }

  async findByEmail(email: string): Promise<IUser | null> {
    return UserModel.findOne({ email })
  }

  async findAll(): Promise<IUser[]> {
    return UserModel.find()
  }
}
