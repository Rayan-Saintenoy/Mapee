import { HttpException, HttpStatus, Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Toilet } from "../toilets/entities/toilet.entity";
import { User } from "../users/entities/user.entity";
import { CreateCommentDto } from "./dto/create-comment.dto";
import { UpdateCommentDto } from "./dto/update-comment.dto";
import { Comment } from "./entities/comment.entity";

@Injectable()
export class CommentsService {
  private readonly logger = new Logger(CommentsService.name);

  constructor(
    @InjectRepository(Comment)
    private readonly CommentRepository: Repository<Comment>,
    @InjectRepository(Toilet)
    private readonly ToiletRepository: Repository<Toilet>,
    @InjectRepository(User)
    private readonly UserRepository: Repository<User>,
  ) {}

  async create(createCommentDto: CreateCommentDto) {
    try {
      const newComment = this.CommentRepository.create({
        ...createCommentDto,
      });

      await this.CommentRepository.save(newComment);

      if (createCommentDto.note !== undefined && createCommentDto.IDToilet) {
        await this.updateToiletAverage(createCommentDto.IDToilet);
      }

      return {
        message: "Comment created successfully",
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

      const comments = await this.CommentRepository.find({
        where: {
          toilet: {
            ID: IDToilet,
          },
        },
        relations: ["user", "toilet"],
        select: {
          ID: true,
          content: true,
          note: true,
          upvote: true,
          downvote: true,
          reportCount: true,
          reporters: true,
          IDToilet: false,
          user: {
            ID: true,
            username: true,
          },
        },
      });

      if (!comments) {
        throw new HttpException(
          "No comments found for toilet : " + toilet.title,
          HttpStatus.NOT_FOUND,
        );
      }

      return comments;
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
      const comments = await this.CommentRepository.find({
        where: {
          user: {
            ID: IDUser,
          },
        },
        relations: ["user", "toilet"],
        select: {
          ID: true,
          content: true,
          note: true,
          upvote: true,
          downvote: true,
          IDToilet: false,
          user: {
            ID: true,
            username: true,
          },
          toilet: {
            title: true,
          },
        },
      });

      if (!comments) {
        throw new HttpException(
          "No comments found for user : " + user.username,
          HttpStatus.NOT_FOUND,
        );
      }

      return comments;
    } catch (error) {
      this.logger.log("error : ", error);

      throw new HttpException(
        "An error occurred",
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async incrementUpDownVote(ID: string, isUpvote: boolean) {
    try {
      const comment = await this.CommentRepository.findOne({
        where: { ID: ID },
      });

      if (!comment) {
        throw new HttpException("Comment not found", HttpStatus.NOT_FOUND);
      }

      if (isUpvote) {
        comment.upvote++;
        await this.CommentRepository.save(comment);
        return {
          message: "Comment Upvoted successfully " + isUpvote,
        };
      } else {
        comment.downvote++;
        await this.CommentRepository.save(comment);
        return {
          message: "Comment Downvoted successfully",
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

  async update(ID: string, updateCommentDto: UpdateCommentDto) {
    try {
      const comment = await this.CommentRepository.findOne({
        where: { ID: ID },
      });

      if (!comment) {
        throw new HttpException("Comment not found", HttpStatus.NOT_FOUND);
      }

      Object.assign(comment, updateCommentDto);

      await this.CommentRepository.save(comment);

      if (updateCommentDto.note !== undefined && comment.IDToilet) {
        await this.updateToiletAverage(comment.IDToilet);
      }

      return {
        message: "Comment updated successfully",
      };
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
      const comment = await this.CommentRepository.findOne({
        where: { ID: ID },
      });

      if (!comment) {
        throw new HttpException("Comment not found", HttpStatus.NOT_FOUND);
      }

      await this.CommentRepository.delete(ID);

      if (comment.IDToilet) {
        await this.updateToiletAverage(comment.IDToilet);
      }

      return {
        message: "Comment deleted successfully",
      };
    } catch (error) {
      this.logger.log("error : ", error);

      throw new HttpException(
        "An error occurred",
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async vote(
    IDComment: string,
    IDUser: string,
    voteType: "upvote" | "downvote",
  ) {
    try {
      const user = await this.UserRepository.findOne({ where: { ID: IDUser } });

      if (!user) {
        throw new HttpException("User not found", HttpStatus.NOT_FOUND);
      }

      const comment = await this.CommentRepository.findOne({
        where: { ID: IDComment },
      });

      if (!comment) {
        throw new HttpException("Comment not found", HttpStatus.NOT_FOUND);
      }

      if (!comment.voters) {
        comment.voters = [];
      }

      const existingVoteIndex = comment.voters.findIndex(
        (voter) => voter.user_id === IDUser,
      );

      if (existingVoteIndex !== -1) {
        const previousVote = comment.voters[existingVoteIndex].type;

        if (previousVote === voteType) {
          // Annuler le vote
          comment.voters.splice(existingVoteIndex, 1);
          comment[voteType] = Math.max(0, comment[voteType] - 1);
        } else {
          // Changer le type de vote
          comment.voters[existingVoteIndex].type = voteType;
          if (voteType === "upvote") {
            comment.upvote++;
            comment.downvote--;
          } else {
            comment.downvote++;
            comment.upvote--;
          }
        }
      } else {
        // Nouveau vote
        comment.voters.push({ user_id: IDUser, type: voteType });
        comment[voteType]++;
      }

      await this.CommentRepository.save(comment);

      return {
        message: `Comment ${voteType}d successfully`,
        comment,
      };
    } catch (error) {
      this.logger.log("error : ", error);
      throw new HttpException(
        "An error occurred",
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async reportComment(commentID: string, userID: string) {
    try {
      const user = await this.UserRepository.findOne({ where: { ID: userID } });

      if (!user) {
        throw new HttpException("User not found", HttpStatus.NOT_FOUND);
      }

      const comment = await this.CommentRepository.findOne({
        where: { ID: commentID },
      });

      if (!comment) {
        throw new HttpException("Comment not found", HttpStatus.NOT_FOUND);
      }

      if (!comment.reporters) {
        comment.reporters = [];
      }

      const hasAlreadyReported = comment.reporters.some(
        (reporter) => reporter.user_id === userID,
      );

      if (hasAlreadyReported) {
        throw new HttpException(
          "You have already reported this comment",
          HttpStatus.BAD_REQUEST,
        );
      }

      comment.reporters.push({ user_id: userID });
      comment.reportCount++;

      if (comment.reportCount >= 5) {
        await this.CommentRepository.delete(comment.ID);

        return {
          message:
            "Comment has been automatically removed due to multiple reports",
          deleted: true,
        };
      } else {
        await this.CommentRepository.save(comment);

        return {
          message: "Comment reported successfully",
          reportCount: comment.reportCount,
          deleted: false,
        };
      }
    } catch (error) {
      this.logger.log("error : ", error);

      if (error instanceof HttpException) {
        throw error;
      }

      throw new HttpException(
        "An error occurred",
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  private async updateToiletAverage(toiletID: string) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      const result = await this.CommentRepository.query(
        `
          SELECT AVG(note) as average_rating
          FROM comments
          WHERE "IDToilet" = $1
            AND note > 0
        `,
        [toiletID],
      );

      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment,@typescript-eslint/no-unsafe-member-access
      const averageRating = result[0]?.average_rating;
      let finalRating = 0;

      if (averageRating !== null && averageRating !== undefined) {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
        finalRating = parseFloat(parseFloat(averageRating).toFixed(2));
      }

      await this.ToiletRepository.update(toiletID, {
        moyenne: finalRating,
      });
    } catch (error) {
      this.logger.log("error updating toilet average: ", error);
    }
  }
}
