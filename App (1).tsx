import { FormEvent, useMemo, useState } from 'react';
import './styles.css';

type Role = 'Employee' | 'Team Leader' | 'Administrator';
type Department = 'MD' | 'Service' | 'Parts' | 'Sales' | 'Accounting';
type TripStatus = 'Draft' | 'Submitted' | 'Approved' | 'Rejected' | 'Completed';
type ExpenseCategory = 'Hotel' | 'Rental Car & Fuel' | 'Taxi & Train' | 'Parking' | 'Meal & Entertainment' | 'Accommodation Allowance' | 'Meal Allowance' | 'Etc';
type Currency = 'EUR' | 'GBP' | 'CHF' | 'NOK' | 'SEK' | 'DKK' | 'PLN' | 'CZK' | 'HUF' | 'RON' | 'BGN' | 'HRK' | 'RSD' | 'TRY' | 'ISK' | 'USD' | 'KRW' | 'JPY' | 'CNY' | 'CAD' | 'AUD';

type User = { id: number; name: string; role: Role; department: Department };
type Trip = {
  id: number;
  name: string;
  purpose: string;
  country: string;
  city: string;
  customer: string;
  project: string;
  costCenter: string;
  startDate: string;
  endDate: string;
  status: TripStatus;
};

type Expense = {
  id: number;
  tripId: number;
  category: ExpenseCategory;
  description: string;
  date: string;
  originalAmount: number;
  originalCurrency: Currency;
  exchangeRate: number;
  eurAmount: number;
  receipt: string;
};

type PerDiem = {
  id: number;
  tripId: number;
  country: string;
  date: string;
  days: number;
  mealAllowance: number;
  accommodationAllowance: number;
  total: number;
};

const currencies: Currency[] = ['EUR', 'GBP', 'CHF', 'NOK', 'SEK', 'DKK', 'PLN', 'CZK', 'HUF', 'RON', 'BGN', 'HRK', 'RSD', 'TRY', 'ISK', 'USD', 'KRW', 'JPY', 'CNY', 'CAD', 'AUD'];
const expenseCategories: ExpenseCategory[] = ['Hotel', 'Rental Car & Fuel', 'Taxi & Train', 'Parking', 'Meal & Entertainment', 'Accommodation Allowance', 'Meal Allowance', 'Etc'];
const tripStatuses: TripStatus[] = ['Draft', 'Submitted', 'Approved', 'Rejected', 'Completed'];
const users: User[] = [
  { id: 1, name: 'Hyungjun Jung', role: 'Employee', department: 'MD' },
  { id: 2, name: 'Peter Gajda', role: 'Employee', department: 'Service' },
  { id: 3, name: 'Marius Paleckas', role: 'Team Leader', department: 'Service' },
  { id: 4, name: 'Rohit Kumar', role: 'Employee', department: 'Service' },
  { id: 5, name: 'Nikolai Gurkin', role: 'Employee', department: 'Service' },
  { id: 6, name: 'Sebastian Skowronek', role: 'Employee', department: 'Parts' },
  { id: 7, name: 'Jong Mi Weinberger', role: 'Team Leader', department: 'Parts' },
  { id: 8, name: 'Chanseong Park', role: 'Employee', department: 'Parts' },
  { id: 9, name: 'Milan Lavko', role: 'Employee', department: 'Parts' },
  { id: 10, name: 'Manuel Rudolf', role: 'Employee', department: 'Parts' },
  { id: 11, name: 'Hyun Woo Kim', role: 'Team Leader', department: 'Sales' },
  { id: 12, name: 'Matthias Thurm', role: 'Employee', department: 'Sales' },
  { id: 13, name: 'Minpyung Kim', role: 'Employee', department: 'Sales' },
  { id: 14, name: 'Jiwon Park', role: 'Employee', department: 'Sales' },
  { id: 15, name: 'Jun-Yong Park', role: 'Employee', department: 'Sales' },
  { id: 16, name: 'Enis Bajrami', role: 'Employee', department: 'Sales' },
  { id: 17, name: 'Sun Mi Park', role: 'Administrator', department: 'Accounting' },
  { id: 18, name: 'Jannik Weigl', role: 'Administrator', department: 'Accounting' },
  { id: 19, name: 'Jaeryeong Jo', role: 'Administrator', department: 'Accounting' },
];

const fxTable: Record<string, Record<string, number>> = {
  '2026-03-15': { EUR: 1, GBP: 0.85, CHF: 0.96, NOK: 11.4, SEK: 10.9, DKK: 7.46, PLN: 4.34, CZK: 24.7, HUF: 387, RON: 4.92, BGN: 1.96, HRK: 7.64, RSD: 117.3, TRY: 35.2, ISK: 150.2, USD: 1.08, KRW: 1580, JPY: 143.2, CNY: 7.72, CAD: 1.46, AUD: 1.64 },
  '2026-08-20': { EUR: 1, GBP: 0.86, CHF: 0.97, NOK: 11.6, SEK: 11.1, DKK: 7.47, PLN: 4.38, CZK: 24.8, HUF: 391, RON: 4.9, BGN: 1.96, HRK: 7.68, RSD: 117.7, TRY: 34.8, ISK: 151.5, USD: 1.12, KRW: 1_540, JPY: 147.2, CNY: 7.74, CAD: 1.5, AUD: 1.66 },
};

const tripsSeed: Trip[] = [
  { id: 1, name: 'German Service Training 2026', purpose: 'Customer training', country: 'Korea', city: 'Seoul', customer: 'Hyundai WIA', project: 'SRV-2026-07', costCenter: 'CC-1203', startDate: '2026-03-10', endDate: '2026-03-18', status: 'Approved' },
  { id: 2, name: 'North America Parts Review', purpose: 'Supplier audit', country: 'USA', city: 'Detroit', customer: 'Mobility Group', project: 'PART-2026-22', costCenter: 'CC-2211', startDate: '2026-08-01', endDate: '2026-08-05', status: 'Submitted' },
];

const expensesSeed: Expense[] = [
  { id: 1, tripId: 1, category: 'Hotel', description: 'Grand Hyatt Seoul', date: '2026-03-15', originalAmount: 100000, originalCurrency: 'KRW', exchangeRate: 1580, eurAmount: 63.29, receipt: 'hotel-seoul.pdf' },
  { id: 2, tripId: 1, category: 'Meal & Entertainment', description: 'Customer dinner', date: '2026-03-16', originalAmount: 92, originalCurrency: 'USD', exchangeRate: 1.08, eurAmount: 85.19, receipt: 'dinner.png' },
  { id: 3, tripId: 1, category: 'Taxi & Train', description: 'Airport transfer', date: '2026-03-14', originalAmount: 38, originalCurrency: 'EUR', exchangeRate: 1, eurAmount: 38, receipt: 'taxi.jpg' },
  { id: 4, tripId: 1, category: 'Parking', description: 'Incheon airport parking', date: '2026-03-12', originalAmount: 24000, originalCurrency: 'KRW', exchangeRate: 1580, eurAmount: 15.19, receipt: 'parking.pdf' },
  { id: 5, tripId: 2, category: 'Hotel', description: 'Detroit downtown stay', date: '2026-08-02', originalAmount: 420, originalCurrency: 'USD', exchangeRate: 1.12, eurAmount: 375, receipt: 'detroit-hotel.pdf' },
];

const perDiemSeed: PerDiem[] = [
  { id: 1, tripId: 1, country: 'Korea', date: '2026-03-10', days: 7, mealAllowance: 180.4, accommodationAllowance: 420, total: 600.4 },
  { id: 2, tripId: 2, country: 'USA', date: '2026-08-01', days: 4, mealAllowance: 130, accommodationAllowance: 240, total: 370 },
];

const defaultUser = users.find((user) => user.name === 'Jannik Weigl') ?? users[0];

const formatMoney = (value: number, currency: Currency = 'EUR') =>
  new Intl.NumberFormat('de-DE', { style: 'currency', currency, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);

const formatPlain = (value: number) => new Intl.NumberFormat('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);

function getFxRate(currency: Currency, date: string): number {
  const dateKey = fxTable[date] ? date : '2026-08-20';
  const rate = fxTable[dateKey][currency] ?? 1;
  return currency === 'EUR' ? 1 : rate;
}

function convertToEuro(amount: number, currency: Currency, date: string): number {
  if (currency === 'EUR') return amount;
  return amount / getFxRate(currency, date);
}

function calculatePerDiem(country: string, date: string, days: number) {
  const rules: Record<string, { meal: number; accommodation: number; currency: Currency }> = {
    Korea: { meal: 32, accommodation: 90, currency: 'EUR' },
    Germany: { meal: 28, accommodation: 110, currency: 'EUR' },
    USA: { meal: 45, accommodation: 150, currency: 'EUR' },
    Japan: { meal: 34, accommodation: 120, currency: 'EUR' },
    default: { meal: 20, accommodation: 60, currency: 'EUR' },
  };
  const rule = rules[country] ?? rules.default;
  const mealAllowance = rule.meal * days;
  const accommodationAllowance = rule.accommodation * days;
  return { mealAllowance, accommodationAllowance, total: mealAllowance + accommodationAllowance };
}

export default function App() {
  const [active, setActive] = useState('Overview');
  const [role, setRole] = useState<Role>(defaultUser.role);
  const [selectedUser, setSelectedUser] = useState<number>(defaultUser.id);
  const [trips, setTrips] = useState<Trip[]>(tripsSeed);
  const [selectedTripId, setSelectedTripId] = useState<number>(1);
  const [expenses, setExpenses] = useState<Expense[]>(expensesSeed);
  const [perDiem, setPerDiem] = useState<PerDiem[]>(perDiemSeed);
  const [query, setQuery] = useState('');
  const [tripSearch, setTripSearch] = useState('');
  const [newTrip, setNewTrip] = useState({ name: '', purpose: '', country: 'Korea', city: '', customer: '', project: '', costCenter: '', startDate: '', endDate: '', status: 'Draft' as TripStatus });
  const [newExpense, setNewExpense] = useState({ tripId: 1, category: 'Hotel' as ExpenseCategory, description: '', date: '', originalAmount: '', originalCurrency: 'EUR' as Currency, receipt: 'receipt.pdf' });
  const [newPerDiem, setNewPerDiem] = useState({ tripId: 1, country: 'Korea', date: '', days: '3' });
  const [dark, setDark] = useState(false);

  const selectedTrip = trips.find((trip) => trip.id === selectedTripId) ?? trips[0];

  const visibleTrips = trips.filter((trip) => `${trip.name} ${trip.country} ${trip.city}`.toLowerCase().includes(tripSearch.toLowerCase()));

  const tripExpenses = expenses.filter((item) => item.tripId === selectedTripId);
  const tripExpenseTotal = tripExpenses.reduce((sum, item) => sum + item.eurAmount, 0);
  const tripPerDiemTotal = perDiem.filter((item) => item.tripId === selectedTripId).reduce((sum, item) => sum + item.total, 0);
  const tripGrandTotal = tripExpenseTotal + tripPerDiemTotal;

  const categoryBreakdown = expenseCategories
    .filter((category) => category !== 'Accommodation Allowance' && category !== 'Meal Allowance')
    .map((category) => ({
      name: category,
      value: tripExpenses.filter((item) => item.category === category).reduce((sum, item) => sum + item.eurAmount, 0),
    }))
    .filter((item) => item.value > 0);

  const reportRows = trips.flatMap((trip) => {
    const tripExpenseItems = expenses.filter((item) => item.tripId === trip.id);
    const tripPerDiems = perDiem.filter((item) => item.tripId === trip.id);
    const employee = users.find((user) => user.id === selectedUser) ?? defaultUser;
    return tripExpenseItems.map((item) => ({
      employee: employee.name,
      department: employee.department,
      teamLead: users.find((u) => u.role === 'Team Leader' && u.department === employee.department)?.name ?? 'N/A',
      trip: trip.name,
      expense: item.description,
      perDiem: tripPerDiems.length ? formatPlain(tripPerDiems.reduce((sum, d) => sum + d.total, 0)) : '0.00',
      originalCurrency: item.originalCurrency,
      originalAmount: item.originalAmount,
      eurAmount: item.eurAmount,
      approvalStatus: trip.status,
      approver: trip.status === 'Approved' ? 'Manager' : 'Pending',
      approvedDate: trip.status === 'Approved' ? trip.endDate : 'Pending',
    }));
  });

  const addTrip = () => {
    if (!newTrip.name) return;
    const trip = {
      id: Date.now(),
      name: newTrip.name,
      purpose: newTrip.purpose || 'Business trip',
      country: newTrip.country,
      city: newTrip.city || 'N/A',
      customer: newTrip.customer || 'Internal',
      project: newTrip.project || 'N/A',
      costCenter: newTrip.costCenter || 'N/A',
      startDate: newTrip.startDate || '2026-01-01',
      endDate: newTrip.endDate || newTrip.startDate || '2026-01-02',
      status: newTrip.status,
    };
    setTrips((prev) => [trip, ...prev]);
    setSelectedTripId(trip.id);
    setNewTrip({ name: '', purpose: '', country: 'Korea', city: '', customer: '', project: '', costCenter: '', startDate: '', endDate: '', status: 'Draft' });
    setActive('Trips');
  };

  const addExpenseEntry = () => {
    const amount = Number(newExpense.originalAmount);
    if (!newExpense.description || !newExpense.date || Number.isNaN(amount) || amount <= 0 || !selectedTrip) return;
    const eurAmount = convertToEuro(amount, newExpense.originalCurrency, newExpense.date);
    const item: Expense = {
      id: Date.now(),
      tripId: selectedTrip.id,
      category: newExpense.category,
      description: newExpense.description,
      date: newExpense.date,
      originalAmount: amount,
      originalCurrency: newExpense.originalCurrency,
      exchangeRate: getFxRate(newExpense.originalCurrency, newExpense.date),
      eurAmount,
      receipt: newExpense.receipt,
    };
    setExpenses((prev) => [item, ...prev]);
    setNewExpense({ tripId: selectedTrip.id, category: 'Hotel', description: '', date: '', originalAmount: '', originalCurrency: 'EUR', receipt: 'receipt.pdf' });
  };

  const addPerDiemEntry = () => {
    if (!newPerDiem.country || !newPerDiem.date || !selectedTrip) return;
    const days = Number(newPerDiem.days) || 1;
    const result = calculatePerDiem(newPerDiem.country, newPerDiem.date, days);
    const entry: PerDiem = {
      id: Date.now(),
      tripId: selectedTrip.id,
      country: newPerDiem.country,
      date: newPerDiem.date,
      days,
      mealAllowance: result.mealAllowance,
      accommodationAllowance: result.accommodationAllowance,
      total: result.total,
    };
    setPerDiem((prev) => [entry, ...prev]);
    setNewPerDiem({ tripId: selectedTrip.id, country: 'Korea', date: '', days: '3' });
  };

  const exportCsv = () => {
    const rows = [
      ['Employee', 'Department', 'Team Leader', 'Trip', 'Expense', 'Per Diem', 'Original Currency', 'Original Amount', 'EUR Amount', 'Approval Status', 'Approver', 'Approval Date'],
      ...reportRows.map((row) => [row.employee, row.department, row.teamLead, row.trip, row.expense, row.perDiem, row.originalCurrency, row.originalAmount, formatPlain(row.eurAmount), row.approvalStatus, row.approver, row.approvedDate]),
    ];
    const csv = rows.map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'travel-expense-report.csv';
    link.click();
  };

  const selectedUserData = users.find((user) => user.id === selectedUser) ?? defaultUser;

  return (
    <div className={dark ? 'app dark' : 'app'}>
      <aside className="sidebar">
        <div className="brand"><span className="brand-mark">N</span><span>navan<span className="brand-dot">.</span></span></div>
        <p className="eyebrow">TRAVEL DESK</p>
        <nav>
          {['Overview', 'Trips', 'Expenses', 'Per Diem', 'Reports', 'Users'].map((item, index) => (
            <button key={item} className={active === item ? 'nav-item active' : 'nav-item'} onClick={() => setActive(item)}>
              <span className="nav-icon">{['⌂', '▣', '⌁', '△', '▤', '⌁'][index]}</span>
              {item}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <button className="nav-item"><span className="nav-icon">⚙</span>Settings</button>
          <div className="profile">
            <div className="avatar">{selectedUserData.name.split(' ').map((part) => part[0]).slice(0, 2).join('')}</div>
            <div>
              <strong>{selectedUserData.name}</strong>
              <small>{selectedUserData.role}</small>
            </div>
            <span>•••</span>
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <p className="eyebrow">{new Date().toLocaleDateString('de-DE', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' }).toUpperCase()}</p>
            <h1>{active === 'Overview' ? `Good morning, ${selectedUserData.name.split(' ')[0]}` : active}</h1>
          </div>
          <div className="top-actions">
            <button className="icon-button" onClick={() => setDark((value) => !value)} aria-label="Toggle theme">{dark ? '☼' : '☾'}</button>
            <select className="role-switch" value={role} onChange={(event) => setRole(event.target.value as Role)}>
              <option value="Employee">Employee</option>
              <option value="Team Leader">Team Leader</option>
              <option value="Administrator">Administrator</option>
            </select>
            <select className="user-switch" value={selectedUser} onChange={(event) => setSelectedUser(Number(event.target.value))}>
              {users.map((user) => <option key={user.id} value={user.id}>{user.name}</option>)}
            </select>
          </div>
        </header>

        {active === 'Overview' && (
          <>
            <section className="hero-row">
              <div>
                <span className="section-kicker">CURRENT TRIP</span>
                <h2>{selectedTrip?.name ?? 'No trip selected'}</h2>
                <p>{selectedTrip ? `${selectedTrip.city}, ${selectedTrip.country}` : 'N/A'} <span className="status">{selectedTrip?.status ?? 'Draft'}</span></p>
              </div>
              <button className="primary" onClick={() => setActive('Trips')}>＋ New trip</button>
            </section>

            <section className="metrics">
              <Metric label="Trip expenses" value={formatMoney(tripExpenseTotal)} note="Original + converted budget" positive />
              <Metric label="Per Diem" value={formatMoney(tripPerDiemTotal)} note="Regulated allowance" />
              <Metric label="Total trip" value={formatMoney(tripGrandTotal)} note="Current trip total" />
              <Metric label="Receipts" value={String(tripExpenses.length)} note={`${tripExpenses.length} linked receipts`} />
            </section>

            <div className="dashboard-grid">
              <section className="panel chart-panel">
                <div className="panel-heading">
                  <div><span className="section-kicker">SPEND ANALYSIS</span><h3>Category split</h3></div>
                </div>
                <div className="donut-wrap">
                  <div className="donut" style={{ background: categoryBreakdown.length ? `conic-gradient(${categoryBreakdown.map((segment, index) => ['#005bac', '#00aeef', '#ee9b79', '#b8cad4', '#6db8ce', '#f0b36a'][index] + ' ' + ((segment.value / Math.max(tripExpenseTotal, 1)) * 100) + '%').join(', ')})` : 'conic-gradient(#dfeaf0 0 100%)' }}>
                    <div><strong>{formatMoney(tripExpenseTotal)}</strong><small>total spend</small></div>
                  </div>
                  <div className="legend">
                    {categoryBreakdown.length ? categoryBreakdown.map((item, index) => (
                      <div key={item.name}><i className={`dot dot-${index}`} /><span>{item.name}</span><strong>{formatMoney(item.value)}</strong></div>
                    )) : <div><span>No spend found</span></div>}
                  </div>
                </div>
              </section>

              <section className="panel chart-panel">
                <div className="panel-heading">
                  <div><span className="section-kicker">COST TREND</span><h3>Per month</h3></div>
                </div>
                <div className="bars">
                  {[40, 55, 62, 70, 68, 80, 76, 92].map((height, index) => (
                    <div key={index} className="bar-group">
                      <div className="bar" style={{ height: `${height}%` }} />
                      <small>{['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'][index]}</small>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </>
        )}

        {active === 'Trips' && (
          <section className="panel page-panel trip-layout">
            <div className="panel-heading">
              <div><span className="section-kicker">TRIP MANAGEMENT</span><h3>Trips</h3></div>
            </div>

            <div className="trip-grid">
              <div className="trip-list">
                <input className="search" placeholder="Search trips" value={tripSearch} onChange={(event) => setTripSearch(event.target.value)} />
                {visibleTrips.map((trip) => (
                  <button key={trip.id} className={selectedTripId === trip.id ? 'trip-card active' : 'trip-card'} onClick={() => setSelectedTripId(trip.id)}>
                    <strong>{trip.name}</strong>
                    <small>{trip.city}, {trip.country}</small>
                    <span>{trip.status}</span>
                  </button>
                ))}
              </div>

              <div className="trip-form">
                <h4>Create or edit trip</h4>
                <div className="form-grid compact">
                  <label>Trip Name<input value={newTrip.name} onChange={(event) => setNewTrip({ ...newTrip, name: event.target.value })} /></label>
                  <label>Purpose<input value={newTrip.purpose} onChange={(event) => setNewTrip({ ...newTrip, purpose: event.target.value })} /></label>
                  <label>Country<input value={newTrip.country} onChange={(event) => setNewTrip({ ...newTrip, country: event.target.value })} /></label>
                  <label>City<input value={newTrip.city} onChange={(event) => setNewTrip({ ...newTrip, city: event.target.value })} /></label>
                  <label>Customer<input value={newTrip.customer} onChange={(event) => setNewTrip({ ...newTrip, customer: event.target.value })} /></label>
                  <label>Project<input value={newTrip.project} onChange={(event) => setNewTrip({ ...newTrip, project: event.target.value })} /></label>
                  <label>Cost Center<input value={newTrip.costCenter} onChange={(event) => setNewTrip({ ...newTrip, costCenter: event.target.value })} /></label>
                  <label>Status<select value={newTrip.status} onChange={(event) => setNewTrip({ ...newTrip, status: event.target.value as TripStatus })}><option>{tripStatuses.map((status) => <option key={status}>{status}</option>)}</option></select></label>
                  <label>Start Date<input type="date" value={newTrip.startDate} onChange={(event) => setNewTrip({ ...newTrip, startDate: event.target.value })} /></label>
                  <label>End Date<input type="date" value={newTrip.endDate} onChange={(event) => setNewTrip({ ...newTrip, endDate: event.target.value })} /></label>
                </div>
                <button className="primary" onClick={addTrip}>Save trip</button>
              </div>
            </div>
          </section>
        )}

        {active === 'Expenses' && selectedTrip && (
          <section className="panel page-panel form-panel">
            <div className="panel-heading">
              <div><span className="section-kicker">TRIP: {selectedTrip.name}</span><h3>Expenses</h3></div>
            </div>

            <div className="form-grid compact">
              <label>Date<input type="date" value={newExpense.date} onChange={(event) => setNewExpense({ ...newExpense, date: event.target.value })} /></label>
              <label>Category<select value={newExpense.category} onChange={(event) => setNewExpense({ ...newExpense, category: event.target.value as ExpenseCategory })}>{expenseCategories.map((category) => <option key={category}>{category}</option>)}</select></label>
              <label className="wide">Description<input value={newExpense.description} onChange={(event) => setNewExpense({ ...newExpense, description: event.target.value })} /></label>
              <label>Original amount<input type="number" step="0.01" value={newExpense.originalAmount} onChange={(event) => setNewExpense({ ...newExpense, originalAmount: event.target.value })} /></label>
              <label>Currency<select value={newExpense.originalCurrency} onChange={(event) => setNewExpense({ ...newExpense, originalCurrency: event.target.value as Currency })}>{currencies.map((currency) => <option key={currency}>{currency}</option>)}</select></label>
              <label>Receipt<input value={newExpense.receipt} onChange={(event) => setNewExpense({ ...newExpense, receipt: event.target.value })} /></label>
            </div>
            <button className="primary" onClick={addExpenseEntry}>Add expense</button>

            <div className="table-wrap">
              <table>
                <thead><tr><th>Date</th><th>Category</th><th>Description</th><th>Original</th><th>Exchange rate</th><th>EUR</th><th>Receipt</th></tr></thead>
                <tbody>
                  {tripExpenses.map((item) => (
                    <tr key={item.id}>
                      <td>{item.date}</td>
                      <td>{item.category}</td>
                      <td>{item.description}</td>
                      <td>{formatPlain(item.originalAmount)} {item.originalCurrency}</td>
                      <td>{formatPlain(item.exchangeRate)}</td>
                      <td>{formatMoney(item.eurAmount)}</td>
                      <td>{item.receipt}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {active === 'Per Diem' && selectedTrip && (
          <section className="panel page-panel form-panel">
            <div className="panel-heading"><div><span className="section-kicker">PER DIEM</span><h3>Accommodation & meal allowance</h3></div></div>
            <div className="form-grid compact">
              <label>Country<select value={newPerDiem.country} onChange={(event) => setNewPerDiem({ ...newPerDiem, country: event.target.value })}><option>Korea</option><option>Germany</option><option>USA</option><option>Japan</option></select></label>
              <label>Travel date<input type="date" value={newPerDiem.date} onChange={(event) => setNewPerDiem({ ...newPerDiem, date: event.target.value })} /></label>
              <label>Number of days<input type="number" min="1" value={newPerDiem.days} onChange={(event) => setNewPerDiem({ ...newPerDiem, days: event.target.value })} /></label>
            </div>
            <button className="primary" onClick={addPerDiemEntry}>Calculate per diem</button>

            <div className="table-wrap">
              <table>
                <thead><tr><th>Country</th><th>Date</th><th>Days</th><th>Meal</th><th>Accommodation</th><th>Total</th></tr></thead>
                <tbody>
                  {perDiem.filter((item) => item.tripId === selectedTrip.id).map((item) => (
                    <tr key={item.id}><td>{item.country}</td><td>{item.date}</td><td>{item.days}</td><td>{formatMoney(item.mealAllowance)}</td><td>{formatMoney(item.accommodationAllowance)}</td><td>{formatMoney(item.total)}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {active === 'Reports' && (
          <section className="panel page-panel report">
            <div className="panel-heading">
              <div><span className="section-kicker">REPORTING</span><h3>Expense report</h3></div>
              <button className="primary" onClick={exportCsv}>Export CSV</button>
            </div>
            <div className="report-grid">
              <div className="report-box"><strong>{reportRows.length}</strong><small>Expense rows</small></div>
              <div className="report-box"><strong>{formatMoney(reportRows.reduce((sum, row) => sum + row.eurAmount, 0))}</strong><small>Converted EUR total</small></div>
              <div className="report-box"><strong>{selectedUserData.department}</strong><small>Department</small></div>
            </div>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Employee</th><th>Trip</th><th>Expense</th><th>Original</th><th>EUR</th><th>Status</th></tr></thead>
                <tbody>
                  {reportRows.slice(0, 10).map((row, index) => (
                    <tr key={`${row.trip}-${index}`}>
                      <td>{row.employee}</td>
                      <td>{row.trip}</td>
                      <td>{row.expense}</td>
                      <td>{formatPlain(row.originalAmount)} {row.originalCurrency}</td>
                      <td>{formatMoney(row.eurAmount)}</td>
                      <td>{row.approvalStatus}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {active === 'Users' && (
          <section className="panel page-panel report">
            <div className="panel-heading"><div><span className="section-kicker">USER DIRECTORY</span><h3>Departments & roles</h3></div></div>
            <div className="user-grid">
              {(['MD', 'Service', 'Parts', 'Sales', 'Accounting'] as Department[]).map((department) => (
                <div key={department} className="user-card">
                  <h4>{department}</h4>
                  <ul>{users.filter((user) => user.department === department).map((user) => <li key={user.id}><strong>{user.name}</strong> <span>{user.role}</span></li>)}</ul>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

function Metric({ label, value, note, positive }: { label: string; value: string; note: string; positive?: boolean }) {
  return (
    <div className="metric">
      <span>{label}</span>
      <strong>{value}</strong>
      <small className={positive ? 'positive' : ''}>{note}</small>
    </div>
  );
}
