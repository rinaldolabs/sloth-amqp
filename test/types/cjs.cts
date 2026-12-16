import {
  createDelaySender,
  NoOpLogger,
  setupDelayedMessageListener,
  slothConnect,
  type SlothConfig,
  type SlothListenerHandle,
} from '@rinaldolabs/sloth-amqp';

const config: SlothConfig = { serviceName: 'consumer', routingKey: 'consumer.key' };

export async function sendReminder(amqpUrl: string): Promise<void> {
  const client = await slothConnect(amqpUrl, { timeoutMs: 1000 });
  const sender = createDelaySender(client, { mandatory: true });
  await sender.send({ data: { id: 1 }, config, logger: new NoOpLogger(), delaySeconds: 60 });
  // @ts-expect-error exactly one delay field is allowed
  await sender.send({
    data: 1,
    config,
    logger: new NoOpLogger(),
    delaySeconds: 1,
    delayMinutes: 1,
  });
}

export function listen(amqpUrl: string): Promise<SlothListenerHandle> {
  return setupDelayedMessageListener({
    amqpUrl,
    config,
    queueType: 'quorum',
    onMessage: (message) => Promise.resolve(void message.content.length),
  });
}
