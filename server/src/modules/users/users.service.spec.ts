import { Test, TestingModule } from "@nestjs/testing";
import { UsersService } from "./users.service";
import { getRepositoryToken } from "@nestjs/typeorm";
import { User } from "./entities/user.entity";
import { CreateUserDto } from "./dto/create-user.dto";
import { UpdateUserDto } from "./dto/update-user.dto";

describe("UsersService", () => {
  let service: UsersService;

  const MockUser = {
    username: "john_doe",
    mail: "john_doe@gmail.com",
    password: "securepassword123",
  };

  const MockUserRepository = {
    create: jest.fn((dto: CreateUserDto) => dto),
    save: jest.fn((user: User) => {
      return Promise.resolve({ ...user });
    }),
    find: jest.fn().mockResolvedValue([MockUser]),
    findOne: jest.fn((ID: string) => {
      return Promise.resolve({
        ...MockUser,
        ID,
      });
    }),
    findByEmail: jest.fn((email: string) => {
      return Promise.resolve({
        ...MockUser,
        mail: email,
      });
    }),
    assign: jest.fn((ID: string, updateUserDto: UpdateUserDto) => {
      return Promise.resolve({
        ID,
        ...updateUserDto,
      });
    }),
    delete: jest.fn((ID: string) => {
      return Promise.resolve({
        ID,
        message: "User deleted successfully",
      });
    }),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: getRepositoryToken(User),
          useValue: MockUserRepository,
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it("should be defined", () => {
    expect(service).toBeDefined();
  });

  describe("create", () => {
    it("should create a new user", async () => {
      const result = await service.create(MockUser);
      expect(result).toEqual({
        message: "User created",
      });
    });
  });

  describe("findAll", () => {
    it("should return all the users", async () => {
      MockUserRepository.find();
      const result = await service.findAll();
      expect(result).toEqual([MockUser]);

      expect(MockUserRepository.find).toHaveBeenCalled();
    });

    it("should find one user by ID", async () => {
      const mockId = "42";

      const result = await service.findOne(mockId);
      expect(result).toEqual({
        ID: {
          where: {
            ID: mockId,
          },
        },
        ...MockUser,
      });
    });

    it("should find one user by email", async () => {
      const mockMail = "john_doe@gmail.com";

      const result = await service.findByEmail(mockMail);
      expect(result).toEqual({
        ID: {
          where: {
            mail: mockMail,
          },
        },
        ...MockUser,
      });
    });
  });

  describe("update", () => {
    it("should update a user", async () => {
      const mockId = "42";

      expect(await service.update(mockId, MockUser)).toEqual({
        message: "User updated successfully",
      });
    });
  });

  describe("delete", () => {
    it("should delete a user", async () => {
      const mockId = "42";

      expect(await service.delete(mockId)).toEqual({
        message: "User deleted successfully",
      });
    });
  });
});
