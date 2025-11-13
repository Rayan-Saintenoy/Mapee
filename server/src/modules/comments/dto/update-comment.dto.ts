import { PartialType } from "@nestjs/mapped-types";
import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsNumber, IsString } from "class-validator";
import { CreateCommentDto } from "./create-comment.dto";

export class UpdateCommentDto extends PartialType(CreateCommentDto) {
  @ApiProperty({ example: "Génial !", required: true })
  @IsString()
  @IsNotEmpty()
  content: string;

  @ApiProperty({ example: 3, required: true })
  @IsNotEmpty()
  @IsNumber()
  note: number;
}
