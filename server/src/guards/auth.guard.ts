import {
  Injectable,
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { Request } from "express";

interface UserFromToken {
  id: string;
  username: string;
  mail: string;
}

interface JwtPayload {
  id: string;
  username: string;
  mail: string;
  iat: number;
  exp: number;
}

interface RequestWithUser extends Request {
  user?: UserFromToken;
}

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<RequestWithUser>();
    const token = this.extractTokenFromHeader(request);

    if (!token) {
      throw new HttpException("Token manquant", HttpStatus.UNAUTHORIZED);
    }

    try {
      // Vérifier le token sans validation d'expiration pour pouvoir examiner le payload
      const payload = await this.jwtService.verifyAsync<JwtPayload>(token, {
        ignoreExpiration: true,
      });

      // Vérifier manuellement l'expiration
      const currentTime = Math.floor(Date.now() / 1000);
      if (payload.exp && payload.exp < currentTime) {
        throw new HttpException(
          {
            message: "need to refresh",
            action: "REFRESH_ACCESS_TOKEN",
          },
          HttpStatus.UNAUTHORIZED,
        );
      }

      request.user = {
        id: payload.id,
        username: payload.username,
        mail: payload.mail,
      };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      // Si ce n'est pas une HttpException, c'est une erreur de validation JWT
      throw new HttpException("Token invalide", HttpStatus.UNAUTHORIZED);
    }

    return true;
  }

  private extractTokenFromHeader(request: Request): string | undefined {
    const [type, token] = request.headers.authorization?.split(" ") ?? [];
    return type === "Bearer" ? token : undefined;
  }
}
