import type { Provider } from './base';
import { DaftProvider } from './daft';
import { MyHomeProvider } from './myhome';
import { MockProvider } from './mock';

export const ALL_PROVIDERS: Record<string, Provider> = {
  [DaftProvider.id]: DaftProvider,
  [MyHomeProvider.id]: MyHomeProvider,
  [MockProvider.id]: MockProvider,
};
