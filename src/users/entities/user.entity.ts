import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    OneToMany,
    CreateDateColumn,
    UpdateDateColumn,
    BaseEntity,
    BeforeInsert,
    Unique,
  } from 'typeorm';
import { Wallet } from "src/wallets/entities/wallet.entity";
import * as bcrypt from 'bcrypt';
import { IsDate, IsEmail, IsNotEmpty, MinLength } from 'class-validator';

@Entity('users')
export class User extends BaseEntity {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    @IsNotEmpty()
    name: string;

    @Column({unique: true})
    @IsNotEmpty()
    @IsEmail()
    email: string;

    @OneToMany(() => Wallet, wallet => wallet.user)
    wallets: Wallet[];

    @Column()
    @IsNotEmpty()
    @MinLength(8)
    password: string;

    @Column({default: 'active'})
    @IsNotEmpty()
    status: string;

    @Column()
    @IsNotEmpty()
    @IsDate()
    @CreateDateColumn()
    createdAt: Date;

    @Column()
    @IsNotEmpty()
    @IsDate()
    @UpdateDateColumn()
    updatedAt: Date;

    @BeforeInsert()
    async hashPassword() {
      this.password = await bcrypt.hash(this.password, 8);
    }
  
    async validatePassword(password: string): Promise<boolean> {
      return bcrypt.compare(password, this.password);
    }
}
