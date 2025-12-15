import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions, TypeOrmOptionsFactory } from '@nestjs/typeorm';

@Injectable()
export class DBConfigService implements TypeOrmOptionsFactory {
  constructor(private configService: ConfigService) {}

  createTypeOrmOptions(): TypeOrmModuleOptions {
    console.log(
      'MysqlDBConfigService',
      this.configService.get('PG_DATABASE_NAME'),
      this.configService.get('PG_HOST'),
    );
    return {
      type: 'postgres',
      host: this.configService.get('PG_HOST'),
      port: this.configService.get('PG_PORT'),
      username: this.configService.get('PG_USER'),
      password: this.configService.get('PG_PASS'),
      database: this.configService.get('PG_DATABASE_NAME'),
      entities: [__dirname + '/**/*.entity{.ts,.js}'],
      synchronize: this.configService.get('NODE_ENV') === 'development',
      logging: ['query', 'error', 'warn', 'log', 'migration', 'schema'],
    };
  }
}
