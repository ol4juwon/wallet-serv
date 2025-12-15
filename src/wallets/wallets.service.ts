import { Injectable } from '@nestjs/common';
import { CreateWalletDto } from './dto/create-wallet.dto';
import { Repository } from 'typeorm';
import { Wallet } from './entities/wallet.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { FundWalletDto } from './dto/fund-account.dto';
import { TransferDto } from './dto/transfer.dto';
import { WalletTransfer } from './entities/wallet-transfers.entity';
import { WalletHistory } from './entities/wallet-history.entity';

@Injectable()
export class WalletsService {
  constructor(
    @InjectRepository(Wallet)
    private readonly walletRepo: Repository<Wallet>,
    @InjectRepository(WalletTransfer)
    private readonly walletTransferRepo: Repository<WalletTransfer>,
    @InjectRepository(WalletHistory)
    private readonly walletHistoryRepo: Repository<WalletHistory>,
  ) { }
  async create(user: any, createWalletDto: CreateWalletDto) {
    try {
      const exists = await this.walletRepo.findOneBy({
        userId: user.userId,
        currency: createWalletDto.currency,
      });
      if (exists) {
        return {
          error: {
            code: 422,
            message: `Wallet with currency ${createWalletDto.currency} already exists for this user`,
          },
        };
      }
      const wallet = this.walletRepo.create({
        userId: user.userId,
        currency: createWalletDto.currency,
        balance: 0.0,
      });
      await this.walletRepo.save(wallet);

      return { data: wallet };
    } catch (error) {
      return {
        error: {
          code: 500,
          message: 'Internal server error',
          error: error.message || 'internal server error ',
        },
      };
    }
  }

  async fund(user: any, fundWalletDto: FundWalletDto) {
    try {
      const { walletId, amount } = fundWalletDto;

      // Validate amount
      if (isNaN(amount) || amount <= 0) {
        return {
          error: {
            code: 400,
            message: 'Invalid amount. Amount must be a positive number.',
          },
        };
      }

      const wallet = await this.walletRepo.findOneBy({
        id: walletId,
        userId: user.userId,
      });
      if (!wallet) {
        return { error: { code: 404, message: 'Wallet not found' } };
      }

      await this.walletRepo.increment(
        { id: walletId, userId: user.userId },
        'balance',
        amount,
      );
      const updatedWallet = await this.walletRepo.findOneBy({
        id: walletId,
        userId: user.userId,
      });

      return { data: updatedWallet, code: 200 };
    } catch (error) {
      return {
        error: {
          code: 500,
          message: 'Internal server error',
          error: error.message || 'internal server error ',
        },
      };
    }
  }

  async transfer(user: any, transferDto: TransferDto) {
    try {
      const exists = await this.walletTransferRepo.findOneBy({
        idempotencyKey: transferDto.idempotencyKey,
      });
      if (exists) {
        return { error: { code: 422, message: 'Transfer already exists' } };
      }

      // TODO: add redis lock and throtle for same amount and same fromWalletId and toWalletId within 5 seconds
      const result = await this.walletRepo.manager.transaction(
        async (transactionalEntityManager) => {
          const { fromWalletId, toWalletId, amount, currency } = transferDto;

          const fromWallet = await transactionalEntityManager.findOne(Wallet, {
            where: {
              id: fromWalletId,
              userId: user.userId,
              currency,
            },
            lock: { mode: 'pessimistic_write' },
          });
          if (!fromWallet) {
            return { error: { code: 404, message: 'Source wallet not found' } };
          }
          const walletTransferSender = transactionalEntityManager.create(
            WalletTransfer,
            {
              idempotencyKey: transferDto.idempotencyKey,
              fromWalletId,
              toWalletId,
              amount,
              currency,
              userId: user.userId,
            },
          );
          const walletHsitoryFrom = transactionalEntityManager.create(
            WalletHistory,
            {
              walletId: fromWalletId,
              changeType: 'DEBIT',
              amount: amount,
              currency: currency,
              userId: user.userId,
              description: `Transfer to wallet ID ${toWalletId}`,
            },
          );

          if (fromWallet.balance < amount) {
            walletTransferSender.status = 'FAILED';
            await transactionalEntityManager.save(
              WalletTransfer,
              walletTransferSender,
            );
            walletHsitoryFrom.status = 'FAILED';
            walletHsitoryFrom.metadata = { reason: 'Insufficient funds' };
            await transactionalEntityManager.save(
              WalletHistory,
              walletHsitoryFrom,
            );
            return {
              error: {
                code: 400,
                message: 'Insufficient funds in source wallet',
              },
            };
          }

          const toWallet = await transactionalEntityManager.findOne(Wallet, {
            where: { id: toWalletId, currency },
            lock: { mode: 'pessimistic_write' },
          });
          if (!toWallet) {
            walletHsitoryFrom.status = 'FAILED';
            walletHsitoryFrom.metadata = {
              reason: 'Destination wallet not found',
            };
            await transactionalEntityManager.save(
              WalletHistory,
              walletHsitoryFrom,
            );
            return {
              error: { code: 404, message: 'Destination wallet not found' },
            };
          }

          const walletHistoryTo = transactionalEntityManager.create(
            WalletHistory,
            {
              walletId: toWalletId,
              changeType: 'CREDIT',
              amount: amount,
              currency: currency,
              userId: user.userId,
              description: `Transfer from wallet ID ${fromWalletId}`,
            },
          );
          await transactionalEntityManager.decrement(
            Wallet,
            {
              id: fromWalletId,
              userId: user.userId,
            },
            'balance',
            amount,
          );

          await transactionalEntityManager.increment(
            Wallet,
            { id: toWalletId },
            'balance',
            amount,
          );
          walletHistoryTo.metadata = {
            balanceBefore: toWallet.balance,
            balanceAfter: Number(toWallet.balance) + Number(amount),
          };
          walletHistoryTo.status = 'SUCCESSFUL';
          walletHsitoryFrom.status = 'SUCCESSFUL';
          walletHsitoryFrom.metadata = {
            balanceBefore: fromWallet.balance,
            balanceAfter: Number(fromWallet.balance) - Number(amount),
          };
          await transactionalEntityManager.save(
            WalletHistory,
            walletHsitoryFrom,
          );

          await transactionalEntityManager.save(WalletHistory, walletHistoryTo);

          walletTransferSender.status = 'SUCCESSFUL';

          await transactionalEntityManager.save(
            WalletTransfer,
            walletTransferSender,
          );

          return { data: { message: 'Transfer successful', code: 200 } };
        },
      );
      if (result.error) {
        return result;
      }
      return { data: result.data, code: 200 };
    } catch (error) {
      console.error('Transfer error:', error);
      // log failed transfer with status FAILED
      const walletTransfer = this.walletTransferRepo.create({
        idempotencyKey: transferDto.idempotencyKey,
        fromWalletId: transferDto.fromWalletId,
        toWalletId: transferDto.toWalletId,
        amount: transferDto.amount,
        currency: transferDto.currency,
        userId: user.userId,
        status: 'FAILED',
      });
      await this.walletTransferRepo.save(walletTransfer);
      return {
        error: {
          code: 500,
          message: 'Internal server error',
          error: error.message || 'internal server error ',
        },
      };
    }
  }

 async getWallets(user) {
    return await this.walletRepo.findBy({ userId: user.userId });
  }

 async getWalletById(id: number, user: any) {
    try {
      const wallet = await this.walletRepo.findOne({
        where: { id, userId: user.userId },
        relations: { histories: true },
      });
      if (!wallet) {
        return { error: { code: 404, message: 'Wallet not found' } };
      }
      return { data: wallet };
    } catch (error) {
      console.error('Get wallet by ID error:', error);
      return {
        error: {
          code: 500,
          message: 'Internal server error',
          error: error.message || 'internal server error ',
        },
      };
    }
  }
}
