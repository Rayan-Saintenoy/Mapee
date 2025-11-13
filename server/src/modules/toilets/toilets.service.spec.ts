import { Test, TestingModule } from "@nestjs/testing";
import { ToiletsService } from "./toilets.service";
import { Toilet } from "./entities/toilet.entity";
import { getRepositoryToken } from "@nestjs/typeorm";
import { CreateToiletDto } from "./dto/create-toilet.dto";
import { UpdateToiletDto } from "./dto/update-toilet.dto";

describe("ToiletsService", () => {
  let service: ToiletsService;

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
    price: 0,
  };

  const MockToiletRepository = {
    create: jest.fn().mockImplementation((dto: CreateToiletDto) => dto),
    save: jest
      .fn()
      .mockImplementation((toilet: Toilet) => Promise.resolve({ ...toilet })),
    find: jest.fn(),
    findOne: jest.fn((ID: string) => {
      return Promise.resolve({
        ...MockToilet,
        ID,
      });
    }),
    assign: jest.fn((ID: string, updateToiletDto: UpdateToiletDto) => {
      return Promise.resolve({
        ID,
        ...updateToiletDto,
      });
    }),
    delete: jest.fn((ID: string) => {
      return Promise.resolve({
        ID,
        message: "Toilet deleted successfully",
      });
    }),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ToiletsService,
        {
          provide: getRepositoryToken(Toilet),
          useValue: MockToiletRepository,
        },
      ],
    }).compile();

    service = module.get<ToiletsService>(ToiletsService);
  });

  it("should be defined", () => {
    expect(service).toBeDefined();
  });

  describe("create", () => {
    it("should create a toilet", async () => {
      expect(await service.create(MockToilet)).toEqual({
        message: "Toilet created successfully",
      });
    });
  });

  describe("findAll", () => {
    it("should return all the toilets", async () => {
      MockToiletRepository.find.mockResolvedValue([MockToilet]);

      const result = await service.findAll();
      expect(result).toEqual([MockToilet]);

      expect(MockToiletRepository.find).toHaveBeenCalled();
    });

    it("should find one toilet", async () => {
      const mockId = "42";

      const result = await service.findOne(mockId);
      expect(result).toEqual({
        ID: {
          where: {
            ID: mockId,
          },
        },
        ...MockToilet,
      });
    });
  });

  describe("update", () => {
    it("should update a toilet", async () => {
      const mockId = "42";

      expect(await service.update(mockId, MockToilet)).toEqual({
        message: "Toilet updated successfully",
      });
    });
  });

  describe("delete", () => {
    it("should delete a toilet", async () => {
      const mockId = "42";

      expect(await service.delete(mockId)).toEqual({
        message: "Toilet deleted successfully",
      });
    });
  });
});
