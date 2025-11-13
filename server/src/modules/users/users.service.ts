import { HttpException, HttpStatus, Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { CreateUserDto } from "./dto/create-user.dto";
import { UpdateUserDto } from "./dto/update-user.dto";
import { VerifiedPasswordDto } from "./dto/verified-password.dto";
import { User } from "./entities/user.entity";
import * as bcrypt from "bcrypt";

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(
    @InjectRepository(User)
    private readonly UserRepository: Repository<User>,
  ) {}

  async create(createUserDto: CreateUserDto) {
    try {
      const newUser = this.UserRepository.create({
        ...createUserDto,
      });

      await this.UserRepository.save(newUser);

      return {
        message: "User created",
      };
    } catch (error) {
      this.logger.log("error : ", error);

      throw new HttpException(
        "An error occurred",
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async findOne(userID: string) {
    try {
      const userFound = await this.UserRepository.findOne({
        where: { ID: userID },
      });

      if (!userFound)
        throw new HttpException("User not found", HttpStatus.NOT_FOUND);

      return userFound;
    } catch (error) {
      this.logger.log("error : " + error);
      throw error;
    }
  }

  async findByEmail(mail: string): Promise<User | null> {
    const user = await this.UserRepository.findOne({
      where: { mail: mail },
    });
    return user || null;
  }

  async update(ID: string, updateUserDto: UpdateUserDto) {
    try {
      const user = await this.UserRepository.findOne({
        where: { ID: ID },
      });

      if (!user)
        throw new HttpException("User not found", HttpStatus.NOT_FOUND);

      if (updateUserDto.password) {
        updateUserDto.password = await bcrypt.hash(updateUserDto.password, 10);
      }

      Object.assign(user, updateUserDto);

      await this.UserRepository.save(user);

      return {
        message: "User updated successfully",
      };
    } catch (error) {
      this.logger.log("error : " + error);
      throw error;
    }
  }

  async delete(ID: string) {
    try {
      const user = await this.UserRepository.findOne({
        where: { ID: ID },
      });

      if (!user)
        throw new HttpException("User not found", HttpStatus.NOT_FOUND);

      await this.UserRepository.delete(ID);

      return {
        message: "User deleted successfully",
      };
    } catch (error) {
      this.logger.log("error : ", error);

      throw new HttpException(
        "An error occurred",
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async verifyPassword(verifiedPassword: VerifiedPasswordDto) {
    try {
      const user = await this.UserRepository.findOne({
        where: { ID: verifiedPassword.IDUser },
      });

      if (!user)
        throw new HttpException("User not found", HttpStatus.NOT_FOUND);

      const isPasswordCorrect = await bcrypt.compare(
        verifiedPassword.password,
        user.password,
      );

      if (!isPasswordCorrect) {
        return {
          valid: false,
          message: "Passwords are different",
        };
      }

      return {
        valid: true,
        message: "Password are the same",
      };
    } catch (error) {
      this.logger.log("error : " + error);
      throw error;
    }
  }
}
