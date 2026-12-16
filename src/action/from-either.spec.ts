import { Result } from 'effect';
import { describe, expect, it } from 'vitest';
import { fromEither } from './from-either';
import { ServerActionError, ServerActionSuccess } from './result';

type NotFound = { _tag: 'NotFound' };

const onError = { NotFound: 'client.notFound' } as const;

const findName = async ({ id }: { id: number }): Promise<Result.Result<string, NotFound>> =>
  id === 1 ? Result.succeed('Jean') : Result.fail({ _tag: 'NotFound' });

describe('fromEither', () => {
  it('should return a success holding the result', async () => {
    const result = await fromEither(findName, { onError })({ id: 1 });

    expect(result).toStrictEqual(ServerActionSuccess('Jean'));
  });

  it('should return the error mapped to the tag of the failure', async () => {
    const result = await fromEither(findName, { onError })({ id: 2 });

    expect(result).toStrictEqual(ServerActionError('client.notFound'));
  });

  it('should give the result to onSuccess', async () => {
    const received = await new Promise((resolve) => {
      fromEither(findName, { onError, onSuccess: resolve })({ id: 1 });
    });

    expect(received).toBe('Jean');
  });
});
