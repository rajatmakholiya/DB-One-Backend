import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-jwt';
import type { JwtFromRequestFunction, StrategyOptions } from 'passport-jwt';
import type { Request } from 'express';

interface JwtPayload {
  sub: string;
  tenantId?: string;
  orgId?: string | null;
  roles?: string[];
}

interface AuthenticatedUser {
  sub: string;
  tenantId: string;
  orgId: string | null;
  roles: string[];
}

@Injectable()
export class JwtStrategy extends PassportStrategy<
  typeof Strategy,
  AuthenticatedUser
>(Strategy) {
  private static readonly bearerTokenExtractor: JwtFromRequestFunction<Request> =
    (request: Request) => {
      const authorizationHeader = request.headers.authorization;
      if (typeof authorizationHeader !== 'string') {
        return null;
      }

      const [scheme, token] = authorizationHeader.split(' ');
      if (scheme?.toLowerCase() !== 'bearer' || !token) {
        return null;
      }

      return token;
    };

  constructor() {
    const options: StrategyOptions = {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      jwtFromRequest: JwtStrategy.bearerTokenExtractor,
      secretOrKey: process.env.JWT_SECRET ?? 'dev-secret',
      ignoreExpiration: false,
    };

    // eslint-disable-next-line @typescript-eslint/no-unsafe-call
    super(options);
  }

  validate(payload: JwtPayload): AuthenticatedUser {
    if (!payload.sub) {
      throw new UnauthorizedException('Invalid JWT payload: subject missing');
    }

    return {
      sub: payload.sub,
      tenantId: payload.tenantId ?? '',
      orgId: payload.orgId ?? null,
      roles: payload.roles ?? [],
    };
  }
}
