import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";

export class CreateUserDto {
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
