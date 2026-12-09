import { filterByStatus, groupByKey, matchesSearchQuery } from './searchFilters';

describe('Search Filters Utility Tests', () => {
  const sample = [
    { id: '1', name: 'Dr. Arjun Rao', specialty: 'Cardiology', status: 'PENDING' },
    { id: '2', name: 'Dr. Priya Sharma', specialty: 'Dermatology', status: 'COMPLETED' }
  ];

  test('matches multi-field case-insensitive search queries', () => {
    expect(sample.filter((d) => matchesSearchQuery(d, 'cardio', ['name', 'specialty'])).length).toBe(1);
    expect(sample.filter((d) => matchesSearchQuery(d, '', ['name', 'specialty'])).length).toBe(2);
  });

  test('filters by status and groups items by key', () => {
    expect(filterByStatus(sample, 'COMPLETED').length).toBe(1);
    expect(filterByStatus(sample, 'ALL').length).toBe(2);
    const grouped = groupByKey(sample, 'specialty');
    expect(Object.keys(grouped)).toEqual(['Cardiology', 'Dermatology']);
  });
});
