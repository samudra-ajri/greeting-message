import { Request, Response } from "express"
import { UserService } from "../services/user.service"
import Joi from "joi"

const createUserSchema = Joi.object({
  name: Joi.string().required(),
  email: Joi.string().email().required(),
  birthday: Joi.string().isoDate().required(),
  timezone: Joi.string().required(),
})

const updateUserSchema = Joi.object({
  name: Joi.string().optional(),
  email: Joi.string().email().optional(),
  birthday: Joi.string().isoDate().optional(),
  timezone: Joi.string().optional(),
})

export class UserController {
  private userService: UserService

  constructor() {
    this.userService = new UserService()
  }

  create = async (req: Request, res: Response): Promise<void> => {
    try {
      const { error, value } = createUserSchema.validate(req.body)
      if (error) {
        res.status(400).json({ error: error.details[0].message })
        return
      }

      const { name, email, birthday, timezone } = value

      const user = await this.userService.createUser({
        name,
        email,
        birthday,
        timezone,
      })
      res.status(201).json(user)
    } catch (error: any) {
      res.status(400).json({ error: error.message })
    }
  }

  getById = async (req: Request, res: Response): Promise<void> => {
    try {
      const id = req.params.id as string
      const user = await this.userService.getUser(id)
      res.status(200).json(user)
    } catch (error: any) {
      res.status(404).json({ error: error.message })
    }
  }

  delete = async (req: Request, res: Response): Promise<void> => {
    try {
      const id = req.params.id as string
      await this.userService.deleteUser(id)
      res.status(204).send()
    } catch (error: any) {
      res.status(404).json({ error: error.message })
    }
  }

  update = async (req: Request, res: Response): Promise<void> => {
    try {
      const id = req.params.id as string

      const { error, value } = updateUserSchema.validate(req.body)
      if (error) {
        res.status(400).json({ error: error.details[0].message })
        return
      }

      const user = await this.userService.updateUser(id, value)
      res.status(200).json(user)
    } catch (error: any) {
      res.status(400).json({ error: error.message })
    }
  }
}
