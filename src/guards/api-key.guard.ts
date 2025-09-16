import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';

@Injectable()
export class ApiKeyGuard implements CanActivate {
  constructor(private configService: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const apiKey = this.extractApiKeyFromHeader(request);

    if (!apiKey) {
      throw new UnauthorizedException('API key is required');
    }

    const validApiKey = this.configService.get<string>('API_KEY');
    
    if (!validApiKey) {
      throw new UnauthorizedException('API key configuration missing');
    }

    if (apiKey !== validApiKey) {
      throw new UnauthorizedException('Invalid API key');
    }

    return true;
  }

  private extractApiKeyFromHeader(request: Request): string | undefined {
    const authorization = request.headers.authorization;
    
    if (!authorization) {
      return undefined;
    }

    // Support "Bearer <api_key>" format
    if (authorization.startsWith('Bearer ')) {
      return authorization.substring(7);
    }

    // Support direct API key in Authorization header
    return authorization;
  }
}