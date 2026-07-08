export interface MockResponseOptions {
  minDelay?: number;
  maxDelay?: number;
  failRate?: number;
}

export async function mockResponse<T>(data: T, options: MockResponseOptions = {}): Promise<T> {
  const minDelay = options.minDelay ?? 250;
  const maxDelay = options.maxDelay ?? 700;
  const failRate = options.failRate ?? 0;
  const delay = Math.floor(Math.random() * (maxDelay - minDelay + 1)) + minDelay;

  await new Promise((resolve) => setTimeout(resolve, delay));

  if (Math.random() < failRate) {
    throw new Error("Mock API error. The future backend contract can reuse this failure state.");
  }

  return data;
}
