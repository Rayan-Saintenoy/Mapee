import { HttpException, HttpStatus, Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { CommentsService } from "../comments/comments.service";
import { User } from "../users/entities/user.entity";
import { CreateToiletDto } from "./dto/create-toilet.dto";
import { UpdateToiletDto } from "./dto/update-toilet.dto";
import { Toilet } from "./entities/toilet.entity";

@Injectable()
export class ToiletsService {
  private readonly logger = new Logger(ToiletsService.name);

  constructor(
    @InjectRepository(Toilet)
    private readonly ToiletRepository: Repository<Toilet>,
    @InjectRepository(User)
    private readonly UserRepository: Repository<User>,
    private readonly commentsService: CommentsService,
  ) {}

  async create(createToiletDto: CreateToiletDto) {
    try {
      const newToilet = this.ToiletRepository.create({
        ...createToiletDto,
      });

      await this.ToiletRepository.save(newToilet);

      return {
        message: "Toilet created successfully",
      };
    } catch (error) {
      this.logger.log("error : ", error);

      throw new HttpException(
        "An error occurred",
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async findAll() {
    try {
      const toilets = await this.ToiletRepository.find();

      if (!toilets) {
        throw new HttpException("No toilet not found", HttpStatus.NOT_FOUND);
      }
      return toilets;
    } catch (error) {
      this.logger.log("error : " + error);
      throw error;
    }
  }

  async findOne(ID: string) {
    try {
      const toilet = await this.ToiletRepository.findOne({
        where: { ID: ID },
      });

      if (!toilet) {
        throw new HttpException("Toilet not found", HttpStatus.NOT_FOUND);
      }
      return toilet;
    } catch (error) {
      this.logger.log("error : " + error);
      throw error;
    }
  }

  async findNearby(
    latitude: number,
    longitude: number,
    radius: number,
  ): Promise<Toilet[]> {
    // Requête SQL pour récupérer les toilettes dans un rayon donné autour d'un point
    return await this.ToiletRepository.query(
      `
        SELECT *,
               ST_Y(location::geometry) AS longitude,
               ST_X(location::geometry) AS latitude,
               ST_Distance(
                 location::geography,
                 ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography
               )                        AS distance
        FROM toilets
        WHERE ST_DWithin(
                location::geography,
                ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography,
                $3
              )
        ORDER BY distance ASC
      `,
      [latitude, longitude, radius],
    );
  }

  async findNearbyRank(
    latitude: number,
    longitude: number,
    radius: number,
  ): Promise<Toilet[]> {
    return await this.ToiletRepository.query(
      `
        SELECT *,
               ST_Y(location::geometry) AS longitude,
               ST_X(location::geometry) AS latitude,
               ST_Distance(
                 location::geography,
                 ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography
               )                        AS distance
        FROM toilets
        WHERE ST_DWithin(
                location::geography,
                ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography,
                $3
              )
        ORDER BY moyenne DESC, distance ASC
      `,
      [latitude, longitude, radius],
    );
  }

  async findAllByIDUser(IDUser: string) {
    try {
      const user = await this.UserRepository.findOne({
        where: { ID: IDUser },
      });

      if (!user) {
        throw new HttpException(
          "No user found for ID : " + IDUser,
          HttpStatus.NOT_FOUND,
        );
      }
      const toilets = await this.ToiletRepository.find({
        where: {
          user: {
            ID: IDUser,
          },
        },
        relations: ["user"],
        select: {
          ID: true,
          title: true,
          location: true,
          moyenne: true,
          isPublic: true,
          isFree: true,
          isHandicap: true,
          isDry: true,
          babyCabin: true,
          washbasin: true,
          automaticDoor: true,
          isUsable: true,
          price: true,
          user: {
            ID: true,
            username: true,
          },
        },
      });
      if (!toilets) {
        throw new HttpException(
          "No toilets found for user : " + user.username,
          HttpStatus.NOT_FOUND,
        );
      }

      return toilets;
    } catch (error) {
      this.logger.log("error : ", error);

      throw new HttpException(
        "An error occurred",
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async update(ID: string, updateToiletDto: UpdateToiletDto) {
    try {
      const toilet = await this.ToiletRepository.findOne({
        where: { ID: ID },
      });

      if (!toilet) {
        throw new HttpException("Toilet not found", HttpStatus.NOT_FOUND);
      }

      Object.assign(toilet, updateToiletDto);

      await this.ToiletRepository.save(toilet);

      return { message: "Toilet updated successfully" };
    } catch (error) {
      this.logger.log("error : " + error);
      throw error;
    }
  }

  async Patch(ID: string, updateToiletDto: UpdateToiletDto) {
    try {
      const toilet = await this.ToiletRepository.findOne({
        where: { ID: ID },
      });

      if (!toilet) {
        throw new HttpException("Toilet not found", HttpStatus.NOT_FOUND);
      }

      Object.assign(toilet, updateToiletDto);

      await this.ToiletRepository.save(toilet);

      return { message: "Toilet patched successfully" };
    } catch (error) {
      this.logger.log("error : " + error);
      throw error;
    }
  }

  async delete(ID: string) {
    try {
      const toilet = await this.ToiletRepository.findOne({
        where: { ID: ID },
      });

      if (!toilet) {
        throw new HttpException("Toilet not found", HttpStatus.NOT_FOUND);
      }

      await this.ToiletRepository.delete(ID);

      return {
        message: "Toilet deleted successfully",
      };
    } catch (error) {
      this.logger.log("error : ", error);
      throw new HttpException(
        "An error occurred",
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async incrementReportEndCount(ID: string, isReport: boolean, IDUser: string) {
    try {
      const toilet = await this.ToiletRepository.findOne({
        where: { ID: ID },
      });

      if (!toilet) {
        throw new HttpException("Comment not found", HttpStatus.NOT_FOUND);
      }

      if (toilet.incidents.IDUsers.includes(IDUser) && isReport) {
        return {
          message: "Vous avez déjà signalé ce toilette.",
        };
      }

      if (isReport) {
        toilet.incidents.ReportCount++;
        toilet.incidents.IDUsers.push(IDUser);
        await this.ToiletRepository.save(toilet);
        return {
          message: "Toilet reported successfully ",
        };
      } else {
        toilet.incidents.EndReportCount++;
        toilet.incidents.EndIDUsers.push(IDUser);
        await this.ToiletRepository.save(toilet);
        return {
          message: "Toilet EndReported successfully",
        };
      }
    } catch (error) {
      this.logger.log("error : ", error);

      throw new HttpException(
        "An error occurred",
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async resetReport(ID: string, updateToiletDto: UpdateToiletDto) {
    try {
      const toilet = await this.ToiletRepository.findOne({
        where: { ID: ID },
      });

      if (!toilet) {
        throw new HttpException("Toilet not found", HttpStatus.NOT_FOUND);
      }

      Object.assign(toilet, updateToiletDto);
      toilet.incidents = {
        UP: true,
        MID: false,
        DOWN: false,
        ReportCount: 0,
        EndReportCount: 0,
        IDUsers: [],
        EndIDUsers: [],
      };

      await this.ToiletRepository.save(toilet);

      return { message: "Toilet report reset successfully" };
    } catch (error) {
      this.logger.log("error : " + error);
      throw error;
    }
  }

  async getStatus(ID: string, updateToiletDto: UpdateToiletDto) {
    try {
      const toilet = await this.ToiletRepository.findOne({
        where: { ID: ID },
      });

      if (!toilet) {
        throw new HttpException("Toilet not found", HttpStatus.NOT_FOUND);
      }

      if (toilet.incidents.EndReportCount >= 5) {
        await this.resetReport(ID, updateToiletDto);
        return {
          status: "UP",
          message:
            "Le nombre de fin de signalement a atteint 5, les incidents ont été réinitialisés.",
        };
      }

      if (toilet.incidents.ReportCount >= 5) {
        toilet.incidents.DOWN = true;
        toilet.incidents.UP = false;
        toilet.incidents.MID = false;
      } else if (
        toilet.incidents.ReportCount >= 3 &&
        toilet.incidents.ReportCount < 5
      ) {
        toilet.incidents.UP = false;
        toilet.incidents.DOWN = false;
        toilet.incidents.MID = true;
      } else {
        toilet.incidents.DOWN = false;
        toilet.incidents.UP = true;
        toilet.incidents.MID = false;
      }

      await this.ToiletRepository.save(toilet);

      let status: string;

      if (toilet.incidents.UP) {
        status = "UP";
      } else if (toilet.incidents.MID) {
        status = "MID";
      } else if (toilet.incidents.DOWN) {
        status = "DOWN";
      } else {
        status = "UNKNOWN";
      }

      return {
        status: status,
        message: "Get Status successfully",
      };
    } catch (error) {
      this.logger.log("error : " + error);
      throw error;
    }
  }
}
