import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";

export class SignOutAuthDto {
  @ApiProperty({
    example: "0I75Y6EfcE5XJE0W7gG1ymEBGHDiJY0yJJdbuRAqsnwBAJBIQ4XoSbGNNBNIj7Og",
    required: true,
  })
  @IsString()
  @IsNotEmpty()
  refresh_token: string;
}
