import { describe, expect, test } from '@jest/globals';
import { moduleKey as aptKey, sortByDate, statusCounts } from '../assets/modules/appointments.js';
import { moduleKey as docKey, filterBySpecialty, searchDoctors } from '../assets/modules/doctors.js';
import { moduleKey as medKey, dueSoon } from '../assets/modules/medicines.js';

describe('CarePlus domain module helpers', () => {
  test('appointments sortByDate & statusCounts handle object and tuple rows', () => {
    expect(aptKey).toBe('appointments');
    const rows = [
      { date: '2026-12-20', status: 'Pending' },
      { date: '2026-12-10', status: 'Confirmed' },
      ['APT-3', 'Dr. Arjun', '2026-12-15', '10:00', 'Custom']
    ];
    const sorted = sortByDate(rows);
    expect(sorted[0].date).toBe('2026-12-10');
    const counts = statusCounts(rows);
    expect(counts.Pending).toBe(1);
    expect(counts.Confirmed).toBe(1);
    expect(counts.Custom).toBe(1);
  });

  test('doctors filterBySpecialty & searchDoctors filter accurately', () => {
    expect(docKey).toBe('doctors');
    const list = [
      { name: 'Dr. Arjun Rao', specialty: 'Cardiology' },
      { name: 'Dr. Priya Sharma', spec: 'Dermatology' }
    ];
    expect(filterBySpecialty(list, 'All').length).toBe(2);
    expect(filterBySpecialty(list, 'Cardiology').length).toBe(1);
    expect(searchDoctors(list, '').length).toBe(2);
    expect(searchDoctors(list, 'priya').length).toBe(1);
    expect(searchDoctors(list, 'cardio').length).toBe(1);
  });

  test('medicines dueSoon slices expected window', () => {
    expect(medKey).toBe('medicines');
    const meds = ['Med A', 'Med B', 'Med C'];
    expect(dueSoon(meds, 2)).toEqual(['Med A', 'Med B']);
  });
});
