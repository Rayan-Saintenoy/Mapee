import { Body, Controller, Post } from "@nestjs/common";
import { AuthService } from "./auth.service";
import { SignUpAuthDto } from "./dto/sign-up-auth-dto";
import { ApiOperation } from "@nestjs/swagger";
import { SignInAuthDto } from "./dto/sign-in-auth-dto";
import { RefreshAuthDto } from "./dto/refresh-auth-dto";
import { SignOutAuthDto } from "./dto/sign-out-auth-dto";

@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post("sign-up")
  @ApiOperation({
    summary: "Route not protected by guards",
    description: "Permet de créer un utilisateur.",
  })
  signUp(@Body() signUpAuthDto: SignUpAuthDto) {
    return this.authService.signUp(signUpAuthDto);
  }

  @Post("sign-in")
  @ApiOperation({
    summary: "Route not protected by guards",
    description: "Permet de se connecter.",
  })
  signIn(@Body() signInAuthDto: SignInAuthDto) {
    return this.authService.signIn(signInAuthDto);
  }

  @Post("/refresh")
  refresh(@Body() refreshDto: RefreshAuthDto) {
    return this.authService.refresh(refreshDto);
  }

  @Post("/sign-out")
  @ApiOperation({
    summary: "Route not protected by guards",
    description: "",
  })
  signOut(@Body() signOutDto: SignOutAuthDto) {
    return this.authService.signOut(signOutDto);
  }
}
