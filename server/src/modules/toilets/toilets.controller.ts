import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
  Query,
} from "@nestjs/common";
import { ApiOperation } from "@nestjs/swagger";
import { CreateToiletDto } from "./dto/create-toilet.dto";
import { UpdateToiletDto } from "./dto/update-toilet.dto";
import { ToiletsService } from "./toilets.service";

@Controller("toilets")
export class ToiletsController {
  constructor(private readonly toiletsService: ToiletsService) {}

  @Post()
  @ApiOperation({
    summary: "Route not protected by guards",
    description: "Permet de créer un toilette.",
  })
  create(@Body() createToiletDto: CreateToiletDto) {
    return this.toiletsService.create(createToiletDto);
  }

  @Get("/")
  @ApiOperation({
    summary: "Route not protected by guards",
    description: "Permet de récupérer tous les toilettes.",
  })
  findAll() {
    return this.toiletsService.findAll();
  }

  @Get("/nearby")
  @ApiOperation({
    summary: "Route not protected by guards",
    description: "Permet de récupérer les toilettes proches d'une position",
  })
  findNearby(
    @Query("lat") lat: string,
    @Query("lng") lng: string,
    @Query("radius") radius?: string,
  ) {
    const latitude = parseFloat(lat);
    const longitude = parseFloat(lng);
    const distance = radius ? parseInt(radius) : 500;

    return this.toiletsService.findNearby(latitude, longitude, distance);
  }

  @Get("/nearby/rank")
  @ApiOperation({
    summary: "Route not protected by guards",
    description:
      "Permet de récupérer les toilettes proches d'une position trièes par du mieux au moins bien noté",
  })
  findNearbyRank(
    @Query("lat") lat: string,
    @Query("lng") lng: string,
    @Query("radius") radius?: string,
  ) {
    const latitude = parseFloat(lat);
    const longitude = parseFloat(lng);
    const distance = radius ? parseInt(radius) : 500;

    return this.toiletsService.findNearbyRank(latitude, longitude, distance);
  }

  @Get("/byuser/:id")
  @ApiOperation({
    summary: "Route not protected by guards",
    description: "Permet de récupérer les toilettes d'un user grâce a son ID",
  })
  findAllByIDUser(@Param("id") id: string) {
    return this.toiletsService.findAllByIDUser(id);
  }

  @Get(":id")
  @ApiOperation({
    summary: "Route not protected by guards",
    description: "Permet de récupérer un toilette grâce à son ID.",
  })
  findOne(@Param("id") id: string) {
    return this.toiletsService.findOne(id);
  }

  @Put(":id")
  @ApiOperation({
    summary: "Route not protected by guards",
    description: "Permet de modifier un toilette grâce à son ID.",
  })
  async update(
    @Param("id") id: string,
    @Body() updateToiletDto: UpdateToiletDto,
  ) {
    await this.toiletsService.getStatus(id, updateToiletDto);
    return this.toiletsService.update(id, updateToiletDto);
  }

  @Patch(":id")
  @ApiOperation({
    summary: "Route not protected by guards",
    description: "Permet de modifier partiellement un toilette grâce à son ID.",
  })
  async patch(
    @Param("id") id: string,
    @Body() updateToiletDto: UpdateToiletDto,
  ) {
    await this.toiletsService.getStatus(id, updateToiletDto);
    return this.toiletsService.Patch(id, updateToiletDto);
  }

  @Delete(":id")
  @ApiOperation({
    summary: "Route not protected by guards",
    description: "Permet de supprimer un toilette grâce à son ID.",
  })
  remove(@Param("id") id: string) {
    return this.toiletsService.delete(id);
  }

  @Patch("/incidents/:id")
  @ApiOperation({
    summary: "Route not protected by guards",
    description:
      "Permet de mettre à jour le nombre de report d'un toilette grâce a son ID.",
  })
  async updateReport(
    @Param("id") id: string,
    @Body("isReport") isReport: boolean,
    @Body("IDUser") IDUser: string,
  ) {
    return this.toiletsService.incrementReportEndCount(id, isReport, IDUser);
  }

  @Put("/incidents/:id")
  @ApiOperation({
    summary: "Route not protected by guards",
    description:
      "Permet de remettre à zéro le nombre de report d'un toilette grâce a son ID.",
  })
  async ResetReport(
    @Param(":id") id: string,
    @Body() updateToiletDto: UpdateToiletDto,
  ) {
    return this.toiletsService.resetReport(id, updateToiletDto);
  }

  @Get("/incidents/:id")
  @ApiOperation({
    summary: "Route not protected by guards",
    description: "Permet de récupérer le status d'un toilette grâce a son ID.",
  })
  GetStatus(
    @Param(":id") id: string,
    @Body() updateToiletDto: UpdateToiletDto,
  ) {
    return this.toiletsService.getStatus(id, updateToiletDto);
  }
}
