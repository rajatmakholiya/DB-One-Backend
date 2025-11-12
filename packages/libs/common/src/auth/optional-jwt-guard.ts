import { CanActivate, ExecutionContext, Injectable } from "@nestjs/common";

@Injectable()
export class OptionalJwtGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest();

    if (process.env.DISABLE_AUTH === "true") {
      req.user = { sub: "anonymous", tenantId: "default" };
      return true;
    }

    const userId = req.header("x-user-id");
    if (userId) {
      req.user = {
        sub: userId,
        tenantId: req.header("x-tenant-id") || "default",
      };
      return true;
    }

    return false;
  }
}
