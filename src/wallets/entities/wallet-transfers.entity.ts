import { Entity, Index, PrimaryGeneratedColumn, Column, CreateDateColumn, BaseEntity, JoinColumn, ManyToOne } from "typeorm";
import { Wallet } from "./wallet.entity";

@Entity('wallet_transfers')
@Index('UQ_transfer_idempotency', ['idempotencyKey'], { unique: true })
export class WalletTransfer extends BaseEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  idempotencyKey: string;

  @Column()
  fromWalletId: number;

  @Column()
  toWalletId: number;

  @Column('decimal')
  amount: number;

  @Column()
  currency: string;

  @Column()
  userId: number;

  @Column({ default: 'FAILED' })
  status: 'SUCCESSFUL' | 'FAILED';

  @CreateDateColumn()
  createdAt: Date;
}