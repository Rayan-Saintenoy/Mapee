import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsNumber, IsString, IsUUID } from "class-validator";

export class CreateCommentDto {
  @ApiProperty({ example: "Génial !", required: false })
  @IsString()
  content: string;

  @ApiProperty({ example: 3, required: false })
  @IsNumber()
  note: number;

  @ApiProperty({ example: 50, required: true })
  @IsNumber()
  upvote: number;

  @ApiProperty({ example: 20, required: true })
  @IsNumber()
  downvote: number;

  @ApiProperty({ example: "uuid-du-toilette" })
  @IsUUID()
  @IsNotEmpty()
  IDToilet: string;

  @ApiProperty({ example: "uuid-du-toilette" })
  @IsUUID()
  @IsNotEmpty()
  IDUser: string;
}
