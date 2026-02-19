import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
  @Get()
  getHello(): { app: string; status: string } {
    return { app: 'nest-app', status: 'ok' };
  }

  @Get('health')
  health(): { status: string } {
    return { status: 'ok' };
  }
}
