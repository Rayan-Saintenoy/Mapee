import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Comment } from "../comments/entities/comment.entity";
import { User } from "../users/entities/user.entity";
import { Toilet } from "./entities/toilet.entity";
import { ToiletsController } from "./toilets.controller";
import { ToiletsService } from "./toilets.service";
import { CommentsModule } from "../comments/comments.module";

@Module({
  imports: [TypeOrmModule.forFeature([User, Toilet, Comment]), CommentsModule],

  controllers: [ToiletsController],
  providers: [ToiletsService],
  exports: [ToiletsService],
})
export class ToiletsModule {}
