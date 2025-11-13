import { PartialType } from "@nestjs/mapped-types";
import { ApiProperty } from "@nestjs/swagger";
import {
  IsBoolean,
  IsNotEmpty,
  IsNumber,
  IsObject,
  IsString,
} from "class-validator";
import { Point } from "geojson";
import { Incidents } from "../entities/toilet.entity";
import { CreateToiletDto } from "./create-toilet.dto";

export class UpdateToiletDto extends PartialType(CreateToiletDto) {
  @ApiProperty({ example: "Toilettes du Jager bar", required: true })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({
    example: {
      type: "Point",
      coordinates: [50.6317874, 3.0535439],
    },
  })
  @IsNotEmpty()
  location: Point;

  @ApiProperty({ example: 3.5, required: true })
  @IsNotEmpty()
  @IsNumber()
  moyenne: number;

  @ApiProperty({ example: true, required: true })
  @IsBoolean()
  @IsNotEmpty()
  isPublic: boolean;

  @ApiProperty({ example: false, required: true })
  @IsBoolean()
  @IsNotEmpty()
  isFree: boolean;

  @ApiProperty({ example: true, required: true })
  @IsBoolean()
  @IsNotEmpty()
  isHandicap: boolean;

  @ApiProperty({ example: false, required: true })
  @IsBoolean()
  @IsNotEmpty()
  isDry: boolean;

  @ApiProperty({ example: false, required: true })
  @IsBoolean()
  @IsNotEmpty()
  babyCabin: boolean;

  @ApiProperty({ example: true, required: true })
  @IsBoolean()
  @IsNotEmpty()
  washbasin: boolean;

  @ApiProperty({ example: false, required: true })
  @IsBoolean()
  @IsNotEmpty()
  automaticDoor: boolean;

  @ApiProperty({ example: false, required: true })
  @IsBoolean()
  @IsNotEmpty()
  isUsable: boolean;

  @ApiProperty({ example: 9, required: true })
  @IsNumber()
  @IsNotEmpty()
  price: number;

  @ApiProperty({
    example: {
      UP: true,
      MID: false,
      DOWN: false,
      ReportCount: 2,
      EndReportCount: 1,
      IDUsers: ["IDUser", "IDUser"],
      EndIDUsers: ["IDUser"],
    },
    required: true,
  })
  @IsObject()
  @IsNotEmpty()
  incidents: Incidents;
}
