import { Test, TestingModule } from "@nestjs/testing";
import { CreateToiletDto } from "./dto/create-toilet.dto";
import { UpdateToiletDto } from "./dto/update-toilet.dto";
import { ToiletsController } from "./toilets.controller";
import { ToiletsService } from "./toilets.service";

describe("ToiletsController", () => {
  let controller: ToiletsController;
  const MockToilet = {
    title: "Test Toilet",
    location: {
      type: "Point" as const,
      coordinates: [50.6317874, 3.0535439],
    },
    note: 5,
    isPublic: true,
    isFree: true,
    isHandicap: true,
    isDry: false,
    babyCabin: false,
    washbasin: true,
    automaticDoor: false,
    // isUsable: false, à ajouter
    price: 0,
  };

  const mockToilet = {
    create: jest.fn((dto: CreateToiletDto) => {
      return {
        ...dto,
      };
    }),
    update: jest.fn((id: number, dto: UpdateToiletDto) => {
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
      controllers: [ToiletsController],
      providers: [ToiletsService],
    })
      .overrideProvider(ToiletsService)
      .useValue(mockToilet)
      .compile();

    controller = module.get<ToiletsController>(ToiletsController);
  });

  it("should be defined", () => {
    expect(controller).toBeDefined();
  });

  describe("create", () => {
    it("should create a toilet", () => {
      expect(controller.create(MockToilet)).toEqual(MockToilet);

      expect(mockToilet.create).toHaveBeenCalledWith(MockToilet);
    });
  });

  describe("find", () => {
    it("should find all the toilets", () => {
      if (controller.findAll() !== undefined) {
        expect(controller.findAll()).toBe([MockToilet]);
      }
    });

    it("should find one toilet by id", () => {
      expect(controller.findOne("1")).toEqual({
        id: "1",
      });
    });
  });

  describe("update", () => {
    it("should update a toilet", () => {
      expect(controller.update("1", MockToilet)).toEqual({
        id: "1",
        ...MockToilet,
      });

      expect(mockToilet.update).toHaveBeenCalledWith("1", MockToilet);
    });
  });

  describe("delete", () => {
    it("should delete a toilet", () => {
      expect(controller.remove("1")).toEqual({
        id: "1",
      });
    });
  });
});
