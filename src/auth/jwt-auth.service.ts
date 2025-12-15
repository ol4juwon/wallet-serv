import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class JwtAuthService {
  constructor(private jwtservice: JwtService) {}

  login(user: any) {
    const payload = { username: user.username, sub: user.id };
    return {
      accessToken: this.jwtservice.sign(payload),
    };
  }
}