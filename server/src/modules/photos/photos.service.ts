import { HttpException, HttpStatus, Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Toilet } from "../toilets/entities/toilet.entity";
import { User } from "../users/entities/user.entity";
import { CreatePhotoDto } from "./dto/create-photo.dto";
import { Photo } from "./entities/photo.entity";

@Injectable()
export class PhotosService {
  private readonly logger = new Logger(PhotosService.name);

  constructor(
    @InjectRepository(Photo)
    private readonly PhotoRepository: Repository<Photo>,
    @InjectRepository(Toilet)
    private readonly ToiletRepository: Repository<Toilet>,
    @InjectRepository(User)
    private readonly UserRepository: Repository<User>,
  ) {}

  async create(createPhotoDto: CreatePhotoDto) {
    try {
      if (typeof createPhotoDto.data === "string") {
        createPhotoDto.data = Buffer.from(createPhotoDto.data, "base64");
      } else if (createPhotoDto.data instanceof Buffer) {
      } else {
        throw new HttpException(
          'Le champ "data" doit être une chaîne base64 ou un Buffer',
          HttpStatus.BAD_REQUEST,
        );
      }

      const newPhoto = this.PhotoRepository.create({
        ...createPhotoDto,
      });

      await this.PhotoRepository.save(newPhoto);

      return {
        message: "Photo uploaded successfully.",
      };
    } catch (error) {
      this.logger.log("error : ", error);

      throw new HttpException(
        "An error occurred",
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async findAllByIDToilet(IDToilet: string) {
    try {
      const toilet = await this.ToiletRepository.findOne({
        where: { ID: IDToilet },
      });

      if (!toilet) {
        throw new HttpException(
          "No toilet found for ID : " + IDToilet,
          HttpStatus.NOT_FOUND,
        );
      }

      const photos = await this.PhotoRepository.find({
        where: {
          toilet: {
            ID: IDToilet,
          },
        },
        relations: ["user", "toilet"],
        select: {
          ID: true,
          title: true,
          data: true,
          mimeType: true,
          fileName: true,
          createdAt: true,
          IDToilet: true,
          user: {
            ID: true,
            username: true,
          },
        },
      });

      if (!photos) {
        throw new HttpException(
          "No photos found for toilet : " + toilet.title,
          HttpStatus.NOT_FOUND,
        );
      }

      photos.forEach((photo: { data: Buffer | string }) => {
        if (photo.data instanceof Buffer) {
          photo.data = photo.data.toString("base64");
        }
      });

      return photos;
    } catch (error) {
      this.logger.log("error : ", error);

      throw new HttpException(
        "An error occurred",
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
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
      const photos = await this.PhotoRepository.find({
        where: {
          user: {
            ID: IDUser,
          },
        },
        relations: ["user", "toilet"],
        select: {
          ID: true,
          title: true,
          data: true,
          mimeType: true,
          createdAt: true,
          IDToilet: true,
          user: {
            ID: true,
            username: true,
          },
        },
      });

      if (!photos) {
        throw new HttpException(
          "No photos found for user : " + user.username,
          HttpStatus.NOT_FOUND,
        );
      }

      photos.forEach((photo: { data: Buffer | string }) => {
        if (photo.data instanceof Buffer) {
          photo.data = photo.data.toString("base64");
        }
      });

      return photos;
    } catch (error) {
      this.logger.log("error : ", error);

      throw new HttpException(
        "An error occurred",
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async delete(ID: string) {
    try {
      const photo = await this.PhotoRepository.findOne({
        where: { ID: ID },
      });

      if (!photo) {
        throw new HttpException("Comment not found", HttpStatus.NOT_FOUND);
      }

      await this.PhotoRepository.delete(ID);

      return {
        message: "Photo deleted successfully",
      };
    } catch (error) {
      this.logger.log("error : ", error);

      throw new HttpException(
        "An error occurred",
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
