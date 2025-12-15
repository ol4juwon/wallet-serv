import { IsNotEmpty, IsIn, IsPositive } from "class-validator";

export class FundWalletDto {
    @IsNotEmpty()
    @IsPositive({ message: 'Amount must be a positive number' })
    amount: number;

    @IsNotEmpty({ message: 'Wallet ID is required' })
    walletId: number;
}
