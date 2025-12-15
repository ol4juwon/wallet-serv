import { Controller, Get, Post, Body, Response, Param, Request, UseGuards } from '@nestjs/common';
import { WalletsService } from './wallets.service';
import { CreateWalletDto } from './dto/create-wallet.dto';
import { UpdateWalletDto } from './dto/update-wallet.dto';
import { AuthGuard } from '@nestjs/passport';
import { FundWalletDto } from './dto/fund-account.dto';
import { TransferDto } from './dto/transfer.dto';

@Controller('wallets')
export class WalletsController {
  constructor(private readonly walletsService: WalletsService) { }

  @UseGuards(AuthGuard('jwt'))
  @Post('/create')
  async create(@Response() res, @Request() req, @Body() createWalletDto: CreateWalletDto) {
    try {
      console.log('createWalletDto', createWalletDto, req.user);
      const { error, data } = await this.walletsService.create(req.user, createWalletDto);
      if (error) {
        return res.status(error.code
          || 400).send(error)
      }
      return res.status(201).send(data);
    } catch (error) {
      return res.status(500).send(error);
    }
  }

  @UseGuards(AuthGuard('jwt'))
  @Post('/fund')
  async fund(@Response() res, @Request() req, @Body() fundWalletDto: FundWalletDto) {
    try {
      const { error, data } = await this.walletsService.fund(req.user,fundWalletDto);
      if (error) {
        return res.status(error.code
          || 400).send(error)
      }
      return res.status(200).json(data);
    } catch (error) {
      return res.status(500).json(error);
    }
  }

  @UseGuards(AuthGuard('jwt'))
  @Post('/transfer')
  async transfer(@Response() res, @Request() req, @Body() transferDto: TransferDto) {
    try {
      const { error, data } = await this.walletsService.transfer(req.user,transferDto);
      if (error) {
        return res.status(error.code
          || 400).send(error)
      }
      return res.status(200).json(data);
    } catch (error) {
      return res.status(500).json(error);
    }
  }

  @UseGuards(AuthGuard('jwt'))
  @Get()
  async getWallets(@Response() res, @Request() req) {
    try {
      const data = await this.walletsService.getWallets(req.user);
      return res.status(200).json(data);
    } catch (error) {
      return res.status(500).json(error);
    }
  }

  @UseGuards(AuthGuard('jwt'))
  @Get(':id')
  async findOne(@Response() res,@Request() req, @Param('id') id: string) {
     try {
      const { error, data } = await this.walletsService.getWalletById(+id, req.user);
      if(error)
        return res.status(error.code || 400).json(error);

      return res.status(200).json(data);
    } catch (error) {
      return res.status(500).json(error);
    }
  }
}
