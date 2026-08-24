import { calculateEmiSchedule } from './emiCalculator';

// Pure function — no mocks needed
test('EMI schedule has correct number of rows', () => {
  const rows = calculateEmiSchedule(500000, 10.5, 24);
  expect(rows).toHaveLength(24);
});

test('final balance rounds to zero', () => {
  const rows = calculateEmiSchedule(500000, 10.5, 24);
  expect(rows[rows.length - 1].balance).toBe(0);
});

test('each row: principal + interest = emi (within rounding)', () => {
  const rows = calculateEmiSchedule(200000, 12, 12);
  rows.forEach((row) => {
    expect(Math.abs(row.principal + row.interest - row.emi)).toBeLessThan(1);
  });
});
