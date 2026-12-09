import { buildPaginatedResponse, parsePagination } from '../utils/pagination.js';

describe('Pagination Utility Unit Tests', () => {
  test('parses valid query params and clamps bounds', () => {
    expect(parsePagination({ page: '3', limit: '15' })).toEqual({ page: 3, limit: 15, skip: 30 });
    expect(parsePagination({ page: '-5', limit: '500' })).toEqual({ page: 1, limit: 100, skip: 0 });
    expect(parsePagination({})).toEqual({ page: 1, limit: 20, skip: 0 });
  });

  test('computes accurate pagination metadata', () => {
    const params = parsePagination({ page: '2', limit: '10' });
    const result = buildPaginatedResponse(['a', 'b'], 25, params);
    expect(result.meta).toEqual({
      page: 2,
      limit: 10,
      total: 25,
      totalPages: 3,
      hasNext: true,
      hasPrev: true
    });
  });
});
