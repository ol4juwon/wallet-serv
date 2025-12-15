import { IsNotEmpty, IsIn } from "class-validator";

export class CreateWalletDto {

    @IsNotEmpty()
    @IsIn(['NGN', 'USD', 'EUR', 'GBP'])
    currency: "NGN" | "USD" | "EUR" | "GBP" | "JPY" ;
}
