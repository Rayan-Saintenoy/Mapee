import { HttpException, HttpStatus, Injectable, Logger } from "@nestjs/common";
import { SignInAuthDto } from "./dto/sign-in-auth-dto";
import { SignUpAuthDto } from "./dto/sign-up-auth-dto";
import { SignOutAuthDto } from "./dto/sign-out-auth-dto";
import { InjectRepository } from "@nestjs/typeorm";
import { AuthRefreshToken } from "./entities/auth.refresh-token.entity";
import { Repository } from "typeorm";
import { User } from "../users/entities/user.entity";
import * as bcrypt from "bcrypt";
import { UsersService } from "../users/users.service";
import { JwtService } from "@nestjs/jwt";
import { generateRandomString } from "../../utils/random";
import { REFRESH_TOKEN_LENGTH } from "../../constants/refresh.token";
import { RefreshAuthDto } from "./dto/refresh-auth-dto";
import * as crypto from "crypto";

function hashRefreshToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly userService: UsersService,
    private jwtService: JwtService,
    @InjectRepository(AuthRefreshToken)
    private readonly RefreshTokenRepository: Repository<AuthRefreshToken>,
    @InjectRepository(User)
    private readonly UserRepository: Repository<User>,
  ) {}

  async signUp(signUpAuthDto: SignUpAuthDto) {
    try {
      const userExist = await this.userService.findByEmail(signUpAuthDto.mail);

      if (userExist) {
        return {
          message: "User already exists",
          statusCode: HttpStatus.CONFLICT,
        };
      }

      const hashedPassword = await bcrypt.hash(signUpAuthDto.password, 10);

      const newUser = this.UserRepository.create({
        ...signUpAuthDto,
        password: hashedPassword,
      });

      await this.UserRepository.save(newUser);

      const payload = {
        id: newUser.ID,
        username: newUser.username,
        mail: newUser.mail,
      };

      const accessToken = await this.jwtService.signAsync(payload);

      const refreshToken = generateRandomString(REFRESH_TOKEN_LENGTH);
      const hashedRefreshToken = hashRefreshToken(refreshToken);

      const newRefreshToken = this.RefreshTokenRepository.create({
        user: newUser,
        token: hashedRefreshToken,
        ExpiresAt: new Date(
          Date.now() + 30 * 24 * 60 * 60 * 1000, // 30 jours
        ),
      });

      await this.RefreshTokenRepository.save(newRefreshToken);

      return {
        message: "User created successfully",
        accessToken: accessToken,
        refreshToken: refreshToken,
      };
    } catch (error) {
      this.logger.log("error : ", error);

      throw new HttpException(
        "An error occurred",
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async signIn(signInAuthDto: SignInAuthDto) {
    try {
      const user = await this.userService.findByEmail(signInAuthDto.mail);
      if (!user) {
        throw new HttpException("User not found", HttpStatus.NOT_FOUND);
      }

      const isPasswordValid = await bcrypt.compare(
        signInAuthDto.password,
        user.password,
      );
      if (!isPasswordValid) {
        throw new HttpException("Invalid credentials", HttpStatus.UNAUTHORIZED);
      }

      const payload = {
        id: user.ID,
        username: user.username,
        mail: user.mail,
      };

      const accessToken = await this.jwtService.signAsync(payload);

      const refreshToken = generateRandomString(REFRESH_TOKEN_LENGTH);
      const hashedRefreshToken = hashRefreshToken(refreshToken);

      const newRefreshToken = this.RefreshTokenRepository.create({
        user: user,
        token: hashedRefreshToken,
        ExpiresAt: new Date(
          Date.now() + 30 * 24 * 60 * 60 * 1000, // 30 jours
        ),
      });

      // Vérifier si un refresh token existe déjà pour cet utilisateur
      const existingRefreshToken = await this.RefreshTokenRepository.findOne({
        where: { user: user },
      });

      if (existingRefreshToken) {
        existingRefreshToken.token = hashedRefreshToken;
        existingRefreshToken.ExpiresAt = new Date(
          Date.now() + 30 * 24 * 60 * 60 * 1000,
        );
        await this.RefreshTokenRepository.save(existingRefreshToken);
      } else {
        await this.RefreshTokenRepository.save(newRefreshToken);
      }

      return {
        message: "Connexion réussie",
        accessToken: accessToken,
        refreshToken: refreshToken,
      };
    } catch (error) {
      // Ne pas logger les erreurs HTTP attendues (erreurs métier)
      if (error instanceof HttpException) {
        throw error;
      }

      // Logger seulement les vraies erreurs techniques
      this.logger.log("error : ", error);

      throw new HttpException(
        "An error occurred",
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async refresh(refreshAuthDto: RefreshAuthDto) {
    try {
      const hashedInputToken = hashRefreshToken(refreshAuthDto.refresh_token);

      const refreshTokenEntity = await this.RefreshTokenRepository.findOne({
        where: { token: hashedInputToken },
        relations: ["user"],
      });

      if (!refreshTokenEntity || refreshTokenEntity.ExpiresAt < new Date()) {
        throw new HttpException(
          "Refresh token not found or expired",
          HttpStatus.UNAUTHORIZED,
        );
      }

      const user = refreshTokenEntity.user;

      const payload = {
        id: user.ID,
        username: user.username,
        mail: user.mail,
      };

      const accessToken = await this.jwtService.signAsync(payload);

      // Générer un nouveau refresh token
      const newRefreshToken = generateRandomString(REFRESH_TOKEN_LENGTH);
      refreshTokenEntity.token = hashRefreshToken(newRefreshToken);
      refreshTokenEntity.ExpiresAt = new Date(
        Date.now() + 30 * 24 * 60 * 60 * 1000,
      );
      await this.RefreshTokenRepository.save(refreshTokenEntity);

      return {
        accessToken: accessToken,
        refreshToken: newRefreshToken,
      };
    } catch (error) {
      this.logger.log("error : ", error);

      throw new HttpException(
        "An error occurred",
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async signOut(signOutAuthDto: SignOutAuthDto) {
    try {
      const hashedInputToken = hashRefreshToken(signOutAuthDto.refresh_token);

      const refreshTokenEntity = await this.RefreshTokenRepository.findOne({
        where: { token: hashedInputToken },
        relations: ["user"],
      });

      if (refreshTokenEntity) {
        await this.RefreshTokenRepository.delete(refreshTokenEntity);
        return;
      }

      return;
    } catch (error) {
      this.logger.log("error : ", error);

      throw new HttpException(
        "An error occurred",
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
