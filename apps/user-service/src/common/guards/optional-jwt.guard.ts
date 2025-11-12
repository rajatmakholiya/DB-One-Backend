import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';

/**
 * Placeholder guard for scaffolding.
 * Replace with your shared JwtAuthGuard from identity-service libs.
 * For now:
 * - if DISABLE_AUTH=true -> allow all
 * - else expects X-User-Id header (uuid as string) as req.user.sub
 */
@Injectable()
export class OptionalJwtGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest();
    if (process.env.DISABLE_AUTH === 'true') {
      req.user = req.user || { sub: '00000000-0000-0000-0000-000000000000', tenantId: 'default-tenant' };
      return true;
    }
    const userId = req.header('x-user-id');
    if (userId) {
      req.user = { sub: userId, tenantId: req.header('x-tenant-id') || 'default-tenant' };
      return true;
    }
    return false;
  }
}
