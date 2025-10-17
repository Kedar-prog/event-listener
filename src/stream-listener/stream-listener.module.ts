import { Module } from '@nestjs/common';
import { StreamListenerService } from './stream-listener.service';
import { StreamListenerController } from './stream-listener.controller';
import { StreamsRepository } from '../../../src/streams/streams.repository'

@Module({
  controllers: [StreamListenerController],
  providers: [StreamListenerService, StreamsRepository],
})
export class StreamListenerModule {}
