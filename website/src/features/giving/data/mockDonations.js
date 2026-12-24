// SAMPLE DATA ONLY, generated so the giving charts have something to draw.
// Real gifts will come from Fapshi (verified on the server) and from offerings recorded by hand.

const FUNDS = [
  ['Tithe', 0.42, [5000, 60000]],
  ['Offering', 0.28, [1000, 15000]],
  ['Building Fund', 0.14, [10000, 150000]],
  ['Missions & Outreach', 0.1, [2000, 30000]],
  ['Charity & Needy Relief', 0.06, [2000, 25000]],
];
const METHODS = ['MTN Mobile Money', 'Orange Money', 'Card', 'Cash (recorded by hand)'];
const NAMES = ['David Mba', 'Esther Kenne', 'Christian Nji', 'Sarah Eyong', 'Paul Tabe', 'Grace Ndi', 'Anonymous', 'Joel Fon', 'Mireille Ewane', 'Anonymous', 'Rita Achu', 'Samuel Ngu'];

// Small seeded random so the sample is the same on every load
let seed = 20261224;
const rand = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);
const pick = (list) => list[Math.floor(rand() * list.length)];
const fund = () => {
  let r = rand();
  for (const f of FUNDS) if ((r -= f[1]) <= 0) return f;
  return FUNDS[0];
};
const round = (n) => Math.round(n / 500) * 500;

const build = () => {
  const out = [];
  // Busier months near the end of the year; December includes the building drive
  const months = [['2026-07', 22], ['2026-08', 24], ['2026-09', 21], ['2026-10', 27], ['2026-11', 26], ['2026-12', 30]];
  let n = 1000;
  for (const [ym, count] of months) {
    const lastDay = ym === '2026-12' ? 23 : 28;
    for (let i = 0; i < count; i++) {
      const [purpose, , [lo, hi]] = fund();
      const name = pick(NAMES);
      const method = pick(METHODS);
      const day = String(1 + Math.floor(rand() * lastDay)).padStart(2, '0');
      const hour = String(7 + Math.floor(rand() * 13)).padStart(2, '0');
      const min = String(Math.floor(rand() * 60)).padStart(2, '0');
      n += 1;
      out.push({
        id: `don-${n}`,
        donorName: name,
        donorEmail: name === 'Anonymous' ? '' : `${name.toLowerCase().replace(/\s+/g, '.')}@example.com`,
        amount: round(lo + rand() * (hi - lo)),
        currency: 'XAF',
        paymentMethod: method,
        purpose,
        date: `${ym}-${day} ${hour}:${min}`,
        status: method.startsWith('Cash') ? 'Audited' : 'Completed',
      });
    }
  }
  return out.sort((a, b) => b.date.localeCompare(a.date));
};

export const initialDonations = build();

export const donationStats = {
  totalAmount: initialDonations.reduce((s, d) => s + d.amount, 0),
  monthlyGoal: 2000000,
  currency: 'XAF',
  totalDonors: new Set(initialDonations.map((d) => d.donorName)).size,
  averageDonation: Math.round(initialDonations.reduce((s, d) => s + d.amount, 0) / initialDonations.length),
};
