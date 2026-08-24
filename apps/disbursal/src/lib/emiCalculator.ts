export interface EmiScheduleRow {
  month: number;
  emi: number;
  principal: number;
  interest: number;
  balance: number;
}

// Pure TypeScript function — no React, fully testable in isolation
export function calculateEmiSchedule(
  principal: number,
  annualRatePercent: number,
  tenureMonths: number,
): EmiScheduleRow[] {
  const r = annualRatePercent / 100 / 12;  // monthly interest rate
  // EMI formula: P * r * (1+r)^n / ((1+r)^n - 1)
  const emi = r === 0
    ? principal / tenureMonths
    : principal * r * Math.pow(1 + r, tenureMonths) / (Math.pow(1 + r, tenureMonths) - 1);

  const schedule: EmiScheduleRow[] = [];
  let balance = principal;

  for (let month = 1; month <= tenureMonths; month++) {
    const interest = balance * r;
    const principalPaid = emi - interest;
    balance -= principalPaid;

    schedule.push({
      month,
      emi: Math.round(emi * 100) / 100,
      principal: Math.round(principalPaid * 100) / 100,
      interest: Math.round(interest * 100) / 100,
      balance: Math.max(0, Math.round(balance * 100) / 100),
    });
  }

  return schedule;
}
