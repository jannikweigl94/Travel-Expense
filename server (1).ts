import express from 'express';
import cors from 'cors';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

type Currency = 'EUR' | 'GBP' | 'CHF' | 'NOK' | 'SEK' | 'DKK' | 'PLN' | 'CZK' | 'HUF' | 'RON' | 'BGN' | 'HRK' | 'RSD' | 'TRY' | 'ISK' | 'USD' | 'KRW' | 'JPY' | 'CNY' | 'CAD' | 'AUD';

const app = express();
const port = Number(process.env.PORT || 3001);
const uploadDirectory = path.join(process.cwd(), 'uploads');
const currencies: Currency[] = ['EUR', 'GBP', 'CHF', 'NOK', 'SEK', 'DKK', 'PLN', 'CZK', 'HUF', 'RON', 'BGN', 'HRK', 'RSD', 'TRY', 'ISK', 'USD', 'KRW', 'JPY', 'CNY', 'CAD', 'AUD'];

const fxTable: Record<string, Record<string, number>> = {
  '2026-03-15': { EUR: 1, GBP: 0.85, CHF: 0.96, NOK: 11.4, SEK: 10.9, DKK: 7.46, PLN: 4.34, CZK: 24.7, HUF: 387, RON: 4.92, BGN: 1.96, HRK: 7.64, RSD: 117.3, TRY: 35.2, ISK: 150.2, USD: 1.08, KRW: 1580, JPY: 143.2, CNY: 7.72, CAD: 1.46, AUD: 1.64 },
  '2026-08-20': { EUR: 1, GBP: 0.86, CHF: 0.97, NOK: 11.6, SEK: 11.1, DKK: 7.47, PLN: 4.38, CZK: 24.8, HUF: 391, RON: 4.9, BGN: 1.96, HRK: 7.68, RSD: 117.7, TRY: 34.8, ISK: 151.5, USD: 1.12, KRW: 1540, JPY: 147.2, CNY: 7.74, CAD: 1.5, AUD: 1.66 },
};

const trips = [
  { id: 1, name: 'German Service Training 2026', purpose: 'Customer training', country: 'Korea', city: 'Seoul', customer: 'Hyundai WIA', project: 'SRV-2026-07', costCenter: 'CC-1203', startDate: '2026-03-10', endDate: '2026-03-18', status: 'Approved' },
  { id: 2, name: 'North America Parts Review', purpose: 'Supplier audit', country: 'USA', city: 'Detroit', customer: 'Mobility Group', project: 'PART-2026-22', costCenter: 'CC-2211', startDate: '2026-08-01', endDate: '2026-08-05', status: 'Submitted' },
];

const expenses = [
  { id: 1, tripId: 1, category: 'Hotel', description: 'Grand Hyatt Seoul', date: '2026-03-15', originalAmount: 100000, originalCurrency: 'KRW', exchangeRate: 1580, eurAmount: 63.29, receipt: 'hotel-seoul.pdf' },
  { id: 2, tripId: 1, category: 'Meal & Entertainment', description: 'Customer dinner', date: '2026-03-16', originalAmount: 92, originalCurrency: 'USD', exchangeRate: 1.08, eurAmount: 85.19, receipt: 'dinner.png' },
];

const perDiem = [
  { id: 1, tripId: 1, country: 'Korea', date: '2026-03-10', days: 7, mealAllowance: 180.4, accommodationAllowance: 420, total: 600.4 },
];

const getFxRate = (currency: Currency, date: string) => {
  const key = fxTable[date] ? date : '2026-08-20';
  return currency === 'EUR' ? 1 : (fxTable[key][currency] ?? 1);
};

const convertToEuro = (amount: number, currency: Currency, date: string) => {
  if (currency === 'EUR') return amount;
  return amount / getFxRate(currency, date);
};

const calculatePerDiem = (country: string, days: number) => {
  const rules: Record<string, { meal: number; accommodation: number }> = {
    Korea: { meal: 32, accommodation: 90 },
    Germany: { meal: 28, accommodation: 110 },
    USA: { meal: 45, accommodation: 150 },
    Japan: { meal: 34, accommodation: 120 },
  };
  const rule = rules[country] ?? { meal: 20, accommodation: 60 };
  const mealAllowance = rule.meal * days;
  const accommodationAllowance = rule.accommodation * days;
  return { mealAllowance, accommodationAllowance, total: mealAllowance + accommodationAllowance };
};

fs.mkdirSync(uploadDirectory, { recursive: true });
const upload = multer({
  dest: uploadDirectory,
  limits: { fileSize: 20 * 1024 * 1024 },
  fileFilter: (_request, file, callback) => {
    const allowed = ['image/jpeg', 'image/png', 'application/pdf'];
    callback(null, allowed.includes(file.mimetype) ? true : false);
  },
});

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(uploadDirectory));

app.get('/api/health', (_request, response) => {
  response.json({ ok: true, service: 'travel-expense-api' });
});

app.get('/api/currencies', (_request, response) => {
  response.json({ currencies, fxTable });
});

app.get('/api/trips', (_request, response) => {
  response.json({ trips });
});

app.post('/api/trips', (request, response) => {
  const payload = request.body ?? {};
  const trip = { id: Date.now(), ...payload };
  trips.push(trip);
  response.status(201).json(trip);
});

app.get('/api/expenses', (request, response) => {
  const tripId = request.query.tripId ? Number(request.query.tripId) : undefined;
  const result = tripId ? expenses.filter((item) => item.tripId === tripId) : expenses;
  response.json({ expenses: result });
});

app.post('/api/expenses', upload.single('receipt'), (request, response) => {
  const payload = request.body ?? {};
  const amount = Number(payload.originalAmount ?? 0);
  const currency = (payload.originalCurrency ?? 'EUR') as Currency;
  const date = String(payload.date ?? '2026-08-20');
  const item = {
    id: Date.now(),
    tripId: Number(payload.tripId ?? 1),
    category: payload.category ?? 'Hotel',
    description: payload.description ?? 'New expense',
    date,
    originalAmount: amount,
    originalCurrency: currency,
    exchangeRate: getFxRate(currency, date),
    eurAmount: convertToEuro(amount, currency, date),
    receipt: request.file?.originalname ?? payload.receipt ?? 'receipt.pdf',
  };
  expenses.push(item);
  response.status(201).json({ ...item, ocrStatus: 'pending' });
});

app.get('/api/per-diem', (request, response) => {
  const country = String(request.query.country ?? 'Korea');
  const days = Number(request.query.days ?? 1);
  response.json({ perDiem: calculatePerDiem(country, days) });
});

app.get('/api/report', (_request, response) => {
  const rows = trips.map((trip) => {
    const entryExpenses = expenses.filter((item) => item.tripId === trip.id);
    const total = entryExpenses.reduce((sum, item) => sum + item.eurAmount, 0);
    return {
      trip: trip.name,
      employee: 'Current employee',
      department: 'Service',
      status: trip.status,
      total,
    };
  });
  response.json({ rows });
});

app.use((error: Error & { code?: string }, _request: express.Request, response: express.Response, _next: express.NextFunction) => {
  response.status(error.code === 'LIMIT_FILE_SIZE' ? 413 : 400).json({ error: error.message || 'Upload failed' });
});

app.listen(port, () => {
  console.log(`Travel expense API listening on http://localhost:${port}`);
});
