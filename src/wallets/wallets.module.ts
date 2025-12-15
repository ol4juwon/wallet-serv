import { Module } from '@nestjs/common';
import { WalletsService } from './wallets.service';
import { WalletsController } from './wallets.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Wallet } from './entities/wallet.entity';
import { WalletHistory } from './entities/wallet-history.entity';
import { WalletTransfer } from './entities/wallet-transfers.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Wallet, WalletHistory, WalletTransfer])],
  controllers: [WalletsController],
  providers: [WalletsService],
})
export class WalletsModule {}
