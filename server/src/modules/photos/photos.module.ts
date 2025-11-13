import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Toilet } from "../toilets/entities/toilet.entity";
import { User } from "../users/entities/user.entity";
import { Photo } from "./entities/photo.entity";
import { PhotosController } from "./photos.controller";
import { PhotosService } from "./photos.service";

@Module({
  imports: [TypeOrmModule.forFeature([User, Toilet, Photo])],

  controllers: [PhotosController],
  providers: [PhotosService],
  exports: [PhotosService],
})
export class PhotosModule {}
