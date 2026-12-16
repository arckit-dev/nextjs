import { Result } from 'effect';
import { describe, expect, it } from 'vitest';
import { withEither, withOptionalEither } from './either';

type NotFound = { _tag: 'NotFound' };

const found = async (): Promise<Result.Result<string, NotFound>> => Result.succeed('Jean');
const missing = async (): Promise<Result.Result<string, NotFound>> => Result.fail({ _tag: 'NotFound' });

describe('withEither', () => {
  it('should add the result to the context', async () => {
    const result = await withEither('name', found)({}, {});

    expect(result).toStrictEqual({ ctx: { name: 'Jean' } });
  });

  it('should call the handler matching the tag of the failure', async () => {
    const result = withEither('name', missing, {
      NotFound: ({ _tag }) => {
        throw new Error(`handled ${_tag}`);
      }
    })({}, {});

    await expect(result).rejects.toThrow('handled NotFound');
  });

  it('should fall back to the not found page without a matching handler', async () => {
    const result = withEither('name', missing)({}, {});

    await expect(result).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404');
  });
});

describe('withOptionalEither', () => {
  it('should add the result to the context', async () => {
    const result = await withOptionalEither('name', found)({}, {});

    expect(result).toStrictEqual({ ctx: { name: 'Jean' } });
  });

  it('should add null to the context on failure', async () => {
    const result = await withOptionalEither('name', missing)({}, {});

    expect(result).toStrictEqual({ ctx: { name: null } });
  });
});
