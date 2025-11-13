import { createParamDecorator, ExecutionContext } from "@nestjs/common";

export interface UserFromToken {
  id: string;
  username: string;
  mail: string;
}

interface RequestWithUser {
  user?: UserFromToken;
}

export const GetUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): UserFromToken | undefined => {
    const request = ctx.switchToHttp().getRequest<RequestWithUser>();
    return request.user;
  },
);
