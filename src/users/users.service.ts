import { Injectable } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { AuthRegisterDto } from 'src/auth/dto/register.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  async create(createUserDto: AuthRegisterDto) {
    const exists = await this.userRepo.findOneBy({email: createUserDto.email})

    if(exists){
        return {error: {code:  422, message: "email already exists"}}
    }
    const user = this.userRepo.create(createUserDto);

    const data = this.userRepo.save(user);
    return {data}
  }

}
