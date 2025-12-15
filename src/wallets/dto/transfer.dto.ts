import { IsIn, IsNotEmpty, IsPositive } from "class-validator";


export class TransferDto {

    @IsNotEmpty()
    fromWalletId: number

    @IsNotEmpty()
    toWalletId: number

    @IsPositive()
    amount: number

    @IsIn(['NGN', 'USD', 'EUR', 'GBP'])
    currency: "NGN" | "USD" | "EUR" | "GBP";
        
    @IsNotEmpty()
    idempotencyKey: string;
}