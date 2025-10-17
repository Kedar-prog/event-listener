import { Injectable, OnModuleInit, Logger, BadGatewayException, BadRequestException } from '@nestjs/common';
import { ethers } from 'ethers';
import { ConfigService } from '@nestjs/config';
import { StreamsRepository } from '../../../src/streams/streams.repository'
import { Abi }  from '../abis/HederaStreamEscrow'
import { StreamStatus, StreamUpdateStatus } from '@prisma/client';
@Injectable()
export class StreamListenerService implements OnModuleInit {
  private readonly logger = new Logger(StreamListenerService.name);
  private contract: ethers.Contract;

  constructor(
    private readonly configService: ConfigService,
    private readonly streamRepository: StreamsRepository
  ) {}

  async onModuleInit() {
    const rpcUrl = this.configService.get<string>('RPC_URL');
    const escrowAddress = this.configService.get<string>('ESCROW_CONTRACT_ADDRESS');

    if(!escrowAddress) {
        throw new BadRequestException("No contract address found")
    }

    const provider = new ethers.JsonRpcProvider(rpcUrl);
    this.contract = new ethers.Contract(escrowAddress, Abi, provider);

    this.logger.log('Starting to listen for TokensLocked events...');

    this.contract.on(
      'TokensLocked',
      async (streamId: string, sender: string, token: string, amount: bigint, timestamp: bigint) => {
        try {
          this.logger.log(`TokensLocked: streamId=${streamId} sender=${sender} amount=${amount.toString()}`);

          // convert bigint to float for DB
          const amountFloat = Number(ethers.formatUnits(amount, 6));

          // ✅ Update stream record
          await this.handleLockEvent(streamId, sender, token, amountFloat, Number(timestamp));

        } catch (err) {
          this.logger.error(`Error processing TokensLocked: ${err.message}`, err.stack);
        }
      }
    );
  }

  private async handleLockEvent(
    streamId: string,
    sender: string,
    token: string,
    amount: number,
    timestamp: number
  ) {
    // You can store or update related stream info here
    const stream = await this.streamRepository.findStream({ where: { id: streamId } });

    await this.streamRepository.updateStream({where: {
      id: streamId
    }, data: {
      status: StreamStatus.ACTIVE
    }})

    //TODO: Call HCS

    if(stream.streamUpdated == StreamUpdateStatus.CREATED) {
      console.log("Have to add changes")
    }
  }
}
