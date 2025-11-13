import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";

export class VerifiedPasswordDto {
  @ApiProperty({ example: "IDUser", required: true })
  @IsString()
  @IsNotEmpty()
  IDUser: string;

  @ApiProperty({ example: "securepassword123", required: true })
  @IsString()
  @IsNotEmpty()
  password: string;
}
