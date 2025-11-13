import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";

export class SignUpAuthDto {
  @ApiProperty({ example: "jesaispas", required: true })
  @IsString()
  @IsNotEmpty()
  username: string;

  @ApiProperty({ example: "jesaispas@gmail.com", required: true })
  @IsString()
  @IsNotEmpty()
  mail: string;

  @ApiProperty({ example: "Mypassword123", required: true })
  @IsString()
  @IsNotEmpty()
  password: string;
}
