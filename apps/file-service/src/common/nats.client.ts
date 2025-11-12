import { Injectable, OnModuleInit } from '@nestjs/common';
import { connect, NatsConnection, StringCodec } from 'nats';
@Injectable()
export class NatsClient implements OnModuleInit {
  private nc!: NatsConnection; private sc = StringCodec();
  async onModuleInit() { this.nc = await connect({ servers: process.env.NATS_URL }); }
  async publish(subject: string, data: any) { await this.nc.publish(subject, this.sc.encode(JSON.stringify(data))); }
}
