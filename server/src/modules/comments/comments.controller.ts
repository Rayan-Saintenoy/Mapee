import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
  UseGuards,
} from "@nestjs/common";
import { ApiOperation } from "@nestjs/swagger";
import { AuthGuard } from "src/guards/auth.guard";
import { GetUser, UserFromToken } from "../../décorators/user.decorator";
import { CommentsService } from "./comments.service";
import { CreateCommentDto } from "./dto/create-comment.dto";
import { UpdateCommentDto } from "./dto/update-comment.dto";

@Controller("comments")
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Post()
  @UseGuards(AuthGuard)
  @ApiOperation({
    summary: "Route protected by guards",
    description: "Permet de créer un commentaire.",
  })
  create(
    @Body() createCommentDto: CreateCommentDto,
    @GetUser() user: UserFromToken,
  ) {
    return this.commentsService.create({
      ...createCommentDto,
      IDUser: user.id,
    });
  }

  @Get("/bytoilet/:id")
  @ApiOperation({
    summary: "Route not protected by guards",
    description:
      "Permet de récupérer les commentaires d'un toilette grâce a son ID",
  })
  findAllByIDToilet(@Param("id") id: string) {
    return this.commentsService.findAllByIDToilet(id);
  }

  @Get("/byuser/:id")
  @ApiOperation({
    summary: "Route not protected by guards",
    description:
      "Permet de récupérer les commentaires d'un user grâce a son ID",
  })
  findAllByIDUser(@Param("id") id: string) {
    return this.commentsService.findAllByIDUser(id);
  }

  @Patch(":id")
  @ApiOperation({
    summary: "Route not protected by guards",
    description: "Permet de voter sur un commentaire.",
  })
  UpvoteDownvote(@Param("id") id: string, @Body("isUpvote") isUpvote: boolean) {
    return this.commentsService.incrementUpDownVote(id, isUpvote);
  }

  @Put(":id")
  @ApiOperation({
    summary: "Route not protected by guards",
    description: "Permet de modifier le comment d'un toilette grâce à son ID.",
  })
  update(@Param("id") id: string, @Body() updateCommentDto: UpdateCommentDto) {
    return this.commentsService.update(id, updateCommentDto);
  }

  @Delete(":id")
  @ApiOperation({
    summary: "Route not protected by guards",
    description: "Permet de supprimer un commentaire.",
  })
  delete(@Param("id") id: string) {
    return this.commentsService.delete(id);
  }

  // PATCH /comments/:id/vote
  @Patch(":id/vote")
  async vote(
    @Param("id") IDComment: string,
    @Body() voteDto: { IDUser: string; voteType: "upvote" | "downvote" },
  ) {
    return this.commentsService.vote(
      IDComment,
      voteDto.IDUser,
      voteDto.voteType,
    );
  }

  @Post(":id/report")
  @ApiOperation({
    summary: "Report a comment",
    description:
      "Allows a logged-in user to report a comment (once per comment).",
  })
  async reportComment(
    @Param("id") commentID: string,
    @Body() reportDto: { IDUser: string },
  ) {
    return this.commentsService.reportComment(commentID, reportDto.IDUser);
  }
}
