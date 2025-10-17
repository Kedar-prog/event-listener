import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { StreamListenerModule } from './stream-listener/stream-listener.module';

@Module({
  imports: [StreamListenerModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
