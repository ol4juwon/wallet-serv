import {
    IsAlpha,
    IsEmail,
    IsNotEmpty,
    IsNotEmptyObject,
    IsOptional,
    IsString,
  } from 'class-validator';
  
  export class AuthRegisterDto {
    @IsEmail()
    @IsNotEmpty()
    @IsOptional()
    email: string;

    @IsString()
    @IsNotEmpty()
    name: string;
  
    @IsNotEmpty()
    password: string;
  }