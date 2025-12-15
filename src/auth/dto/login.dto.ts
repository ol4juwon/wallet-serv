import {
    IsAlpha,
    IsEmail,
    IsNotEmpty,
    IsNotEmptyObject,
    IsOptional,
    IsString,
  } from 'class-validator';
  
  export class AuthLoginDto {
    @IsEmail()
    @IsNotEmpty()
    @IsOptional()
    email: string;
  
    @IsNotEmpty()
    password: string;
  }