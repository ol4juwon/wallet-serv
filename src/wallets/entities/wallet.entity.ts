import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    OneToMany,
    JoinColumn,
    BaseEntity,
    UpdateDateColumn,
    CreateDateColumn,
    Unique,
  } from 'typeorm';
  import { User } from 'src/users/entities/user.entity';
  import { WalletHistory } from 'src/wallets/entities/wallet-history.entity';
import { IsDate, IsNotEmpty } from 'class-validator';
import { WalletTransfer } from './wallet-transfers.entity';
 
  @Entity('wallets')
  @Unique('UQ_user_currency', ['userId', 'currency'])
  export class Wallet extends BaseEntity {
    @PrimaryGeneratedColumn()
    id: number;
  
    @Column()
    currency: "NGN" | "USD" | "EUR" | "GBP" | "JPY";
  
    @Column({ type: 'decimal', default: 0.00 })
    balance: number;
  
    @ManyToOne(() => User, user => user.wallets, {
      onDelete: 'CASCADE',
    })
    @JoinColumn({ name: 'userId' })
    user: User;
  
    @Column()
    userId: number;

    @OneToMany(() => WalletHistory, history => history.wallet)
    histories: WalletHistory[];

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

    
  }