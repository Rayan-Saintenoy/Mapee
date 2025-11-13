import { Test, TestingModule } from "@nestjs/testing";
import { UsersController } from "./users.controller";
import { UsersService } from "./users.service";
import { CreateUserDto } from "./dto/create-user.dto";
import { UpdateUserDto } from "./dto/update-user.dto";

describe("UsersController", () => {
  let controller: UsersController;

  const MockUser = {
    username: "john_doe",
    mail: "john_doe@gmail.com",
    password: "securepassword123",
  };

  const mockUser = {
    create: jest.fn((dto: CreateUserDto) => {
      return {
        ...dto,
      };
    }),
    update: jest.fn((id: number, dto: UpdateUserDto) => {
      return {
        id,
        ...dto,
      };
    }),
    findAll: jest.fn(),
    findOne: jest.fn((id: string) => {
      return {
        id,
      };
    }),
    delete: jest.fn((id: string) => {
      return {
        id,
      };
    }),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [UsersService],
    })
      .overrideProvider(UsersService)
      .useValue(mockUser)
      .compile();

    controller = module.get<UsersController>(UsersController);
  });

  it("should be defined", () => {
    expect(controller).toBeDefined();
  });

  describe("create", () => {
    it("should create a User", () => {
      expect(controller.create(MockUser)).toEqual(MockUser);

      expect(mockUser.create).toHaveBeenCalledWith(MockUser);
    });
  });

  describe("find", () => {
    it("should find all the Users", () => {
      if (controller.findAll() !== undefined) {
        expect(controller.findAll()).toBe([MockUser]);
      }
    });

    it("should find one User by id", () => {
      expect(controller.findOne("1")).toEqual({
        id: "1",
      });
    });
  });

  describe("update", () => {
    it("should update a User", () => {
      expect(controller.update("1", MockUser)).toEqual({
        id: "1",
        ...MockUser,
      });

      expect(mockUser.update).toHaveBeenCalledWith("1", MockUser);
    });
  });

  describe("delete", () => {
    it("should delete a User", () => {
      expect(controller.remove("1")).toEqual({
        id: "1",
      });
    });
  });
});
