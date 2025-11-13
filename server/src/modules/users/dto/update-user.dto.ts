import { PartialType } from "@nestjs/mapped-types";
import { CreateUserDto } from "./create-user.dto";
import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";

export class UpdateUserDto extends PartialType(CreateUserDto) {
  @ApiProperty({ example: "john_doe", required: true })
  @IsString()
  @IsNotEmpty()
  username: string;

  @ApiProperty({ example: "john_doe@gmail.com", required: true })
  @IsString()
  @IsNotEmpty()
  mail: string;

  @ApiProperty({ example: "securepassword123", required: true })
  @IsString()
  @IsNotEmpty()
  password: string;
}
