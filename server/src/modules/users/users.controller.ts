import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  UseGuards,
} from "@nestjs/common";
import { ApiOperation } from "@nestjs/swagger";
import { GetUser, UserFromToken } from "../../décorators/user.decorator";
import { AuthGuard } from "../../guards/auth.guard";
import { CreateUserDto } from "./dto/create-user.dto";
import { UpdateUserDto } from "./dto/update-user.dto";
import { VerifiedPasswordDto } from "./dto/verified-password.dto";
import { UsersService } from "./users.service";

@Controller("users")
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @ApiOperation({
    summary: "Create a new user",
    description: "This route allows you to create a new user.",
  })
  create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  @Get("/")
  @UseGuards(AuthGuard)
  @ApiOperation({
    summary: "Get a user by ID",
    description: "This route allows you to retrieve a user by their ID.",
  })
  findOne(@GetUser() user: UserFromToken) {
    return this.usersService.findOne(user.id);
  }

  @Put(":id")
  @ApiOperation({
    summary: "Update a user",
    description: "This route allows you to update a user's information.",
  })
  update(@Param("id") id: string, @Body() updateUserDto: UpdateUserDto) {
    return this.usersService.update(id, updateUserDto);
  }

  @Delete(":id")
  @ApiOperation({
    summary: "Delete a user",
    description: "This route allows you to delete a user by their ID.",
  })
  remove(@Param("id") id: string) {
    return this.usersService.delete(id);
  }

  @Get("/me")
  @UseGuards(AuthGuard)
  @ApiOperation({
    summary: "Get current user",
    description:
      "This route allows you to retrieve the current user's information.",
  })
  getMe(@GetUser() user: UserFromToken) {
    return this.usersService.findOne(user.id);
  }

  @Post("/verified")
  @ApiOperation({
    summary: "Password verification",
    description: "Verified the correspondance of the oldPassword of the user",
  })
  verifyPassword(@Body() verifyPassword: VerifiedPasswordDto) {
    return this.usersService.verifyPassword(verifyPassword);
  }
}
