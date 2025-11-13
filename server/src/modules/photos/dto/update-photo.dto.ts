import { ApiProperty, PartialType } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsDate, IsNotEmpty, IsOptional, IsString } from "class-validator";
import { CreatePhotoDto } from "./create-photo.dto";

export class UpdatePhotoDto extends PartialType(CreatePhotoDto) {
  @ApiProperty({ example: "Photo des toilettes du Jager bar", required: true })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ example: "Binaire de la photo", required: true })
  @IsNotEmpty()
  // Pas de class validator pour le type Buffer à vérifier dans service/controller
  data: Buffer;

  @ApiProperty({ example: "Extension de la photo .jpg .png", required: true })
  @IsString()
  @IsNotEmpty()
  mimeType: string;

  @ApiProperty({ example: "Nom du fichier", required: false })
  @IsString()
  @IsOptional()
  fileName: string;

  @ApiProperty({ example: "Date de création de la photo", required: false })
  @IsDate()
  @IsOptional()
  @Type(() => Date)
  createdAt?: Date;

  @ApiProperty({ example: "Id toilet", required: true })
  @IsString()
  @IsNotEmpty()
  IDToilet: string;

  @ApiProperty({ example: "Id user", required: true })
  @IsString()
  @IsNotEmpty()
  IDUser: string;
}
