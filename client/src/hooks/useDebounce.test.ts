import { debounceFn } from './useDebounce';

describe('debounceFn performance utility', () => {
  test('coalesces rapid calls into a single trailing execution', async () => {
    const fn = jest.fn();
    const debounced = debounceFn(fn, 30);

    debounced('a');
    debounced('ab');
    debounced('abc');

    expect(fn).not.toHaveBeenCalled();
    await new Promise((r) => setTimeout(r, 55));
    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenCalledWith('abc');
  });
});
