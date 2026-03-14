import { Request, Response } from "express"
import { UserController } from "../../src/controllers/user.controller"
import { UserService } from "../../src/services/user.service"

jest.mock("../../src/services/user.service")

describe("UserController", () => {
  let userController: UserController
  let mockRequest: Partial<Request>
  let mockResponse: Partial<Response>
  let mockJson: jest.Mock
  let mockStatus: jest.Mock
  let mockSend: jest.Mock

  beforeEach(() => {
    userController = new UserController()
    mockJson = jest.fn()
    mockStatus = jest.fn().mockReturnValue({ json: mockJson, send: jest.fn() })
    mockSend = jest.fn()
    mockResponse = {
      status: mockStatus,
      json: mockJson,
      send: mockSend,
    }
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  describe("create", () => {
    it("should return 400 if missing required fields", async () => {
      mockRequest = { body: { name: "Test" } } // missing email, birthday, timezone
      await userController.create(
        mockRequest as Request,
        mockResponse as Response,
      )

      expect(mockStatus).toHaveBeenCalledWith(400)
      expect(mockJson).toHaveBeenCalledWith({
        error: expect.stringContaining('"email" is required'),
      })
    })

    it("should return 400 if email is invalid", async () => {
      mockRequest = {
        body: {
          name: "Test User",
          email: "invalid-email",
          birthday: "2000-01-01",
          timezone: "America/New_York",
        },
      }

      await userController.create(
        mockRequest as Request,
        mockResponse as Response,
      )

      expect(mockStatus).toHaveBeenCalledWith(400)
      expect(mockJson).toHaveBeenCalledWith({
        error: expect.stringContaining('"email" must be a valid email'),
      })
    })

    it("should create a user and return 201 on success", async () => {
      const mockUser = { id: "123", name: "Test", email: "test@example.com" }
      ;(UserService.prototype.createUser as jest.Mock).mockResolvedValue(
        mockUser,
      )

      mockRequest = {
        body: {
          name: "Test",
          email: "test@example.com",
          birthday: "2000-01-01",
          timezone: "America/New_York",
        },
      }

      await userController.create(
        mockRequest as Request,
        mockResponse as Response,
      )

      expect(mockStatus).toHaveBeenCalledWith(201)
      expect(mockJson).toHaveBeenCalledWith(mockUser)
    })
  })
})
