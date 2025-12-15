import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    JoinColumn,
    BaseEntity,
    UpdateDateColumn,
    CreateDateColumn,
  } from 'typeorm';
  import { User } from 'src/users/entities/user.entity';
  import { Wallet } from 'src/wallets/entities/wallet.entity';
import { IsDate, IsNotEmpty } from 'class-validator';
 
  @Entity('wallet_histories')
  export class WalletHistory extends BaseEntity {
    @PrimaryGeneratedColumn()
    id: number;
  
    @ManyToOne(() => Wallet, wallet => wallet.histories, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'walletId' })
    wallet: Wallet;

    @Column()
    walletId: number;
  
    action: 'deposit' | 'withdrawal' | 'transfer_in' | 'transfer_out';
  
    @Column({ type: 'decimal' })
    amount: number;
  
    @ManyToOne(() => User, user => user.wallets, {
      onDelete: 'CASCADE',
    })
    @JoinColumn({ name: 'userId' })
    user: User;

    @Column({default:"PENDING"})
    status: 'PENDING' | 'SUCCESSFUL' | 'FAILED';
  
    @Column()
    userId: number;

    @Column({ type: 'json', nullable: true })
    metadata: Record<string, any> | null;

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