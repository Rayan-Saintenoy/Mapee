import { Body, Controller, Delete, Get, Param, Post } from "@nestjs/common";
import { ApiOperation } from "@nestjs/swagger";
import { CreatePhotoDto } from "./dto/create-photo.dto";
import { PhotosService } from "./photos.service";

@Controller("photos")
export class PhotosController {
  constructor(private readonly photosService: PhotosService) {}

  @Post()
  //@UseGuards(AuthGuard)
  @ApiOperation({
    summary: "Route protected by guards",
    description: "Permet d'upload une photo.",
  })
  create(@Body() createPhotoDto: CreatePhotoDto) {
    return this.photosService.create(createPhotoDto);
  }

  @Get("/bytoilet/:id")
  @ApiOperation({
    summary: "Route not protected by guards",
    description: "Permet de récupérer les photos d'un toilette grâce a son ID",
  })
  findAllByIDToilet(@Param("id") id: string) {
    return this.photosService.findAllByIDToilet(id);
  }

  @Get("/byuser/:id")
  @ApiOperation({
    summary: "Route not protected by guards",
    description: "Permet de récupérer les photos d'un user grâce a son ID",
  })
  findAllByIDUser(@Param("id") id: string) {
    return this.photosService.findAllByIDUser(id);
  }

  @Delete(":id")
  @ApiOperation({
    summary: "Route not protected by guards",
    description: "Permet de supprimer une photo grâce a son ID.",
  })
  delete(@Param("id") id: string) {
    return this.photosService.delete(id);
  }
}
