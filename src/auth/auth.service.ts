import { Injectable } from '@nestjs/common';
import { AuthLoginDto } from './dto/login.dto';
import { AuthRegisterDto } from './dto/register.dto';
import { UsersService } from 'src/users/users.service';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from 'src/users/entities/user.entity';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,) { }

  async register(registerDto: AuthRegisterDto) {
    const exists = await this.userRepo.findOneBy({email: registerDto.email})

    if(exists){
        return {error: {code:  422, message: "email already exists"}}
    }
    const user = this.userRepo.create(registerDto);

    const data = this.userRepo.save(user);
    return {data}

  }

 async  login(loginDto: AuthLoginDto) {
    const user  = await this.userRepo.findOneBy({email: loginDto.email});
    if(!user){
        return {error: {code:  404, message: "user not found"}}
    }

    const isPasswordValid = bcrypt.compareSync(loginDto.password, user.password);
    if(!isPasswordValid){
        return {error: {code:  401, message: "invalid credentials"}}
    } 

    const payload = { sub: user.id, email: user.email, status: user.status };
    const token = this.jwtService.sign(payload);

    return {data: { token }}
    
  }

  logout(logoutDto: any) {
    return 'This action adds a new auth';
  }
}
