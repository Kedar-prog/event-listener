import { Controller } from '@nestjs/common';
import { StreamListenerService } from './stream-listener.service';

@Controller('stream-listener')
export class StreamListenerController {
  constructor(private readonly streamListenerService: StreamListenerService) {}
}
