import { useState, useEffect } from 'react';
import { adminAPI } from '../api';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, Legend
} from 'recharts';
import { format, parseISO } from 'date-fns';

const COLORS = ['#4f8ef7', '#7c3aed', '#10b981', '#f59e0b'];

export default function AdminPanel() {
    const [tab, setTab] = useState('analytics');
    const [analytics, setAnalytics] = useState(null);
    const [users, setUsers] = useState([]);
    const [bookingDate, setBookingDate] = useState(format(new Date(), 'yyyy-MM-dd'));
    const [dayBookings, setDayBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        Promise.all([adminAPI.getAnalytics(), adminAPI.getUsers()])
            .then(([a, u]) => { setAnalytics(a.data); setUsers(u.data); })
            .finally(() => setLoading(false));
    }, []);

    useEffect(() => {
        if (tab === 'attendance') {
            adminAPI.getBookingsByDate(bookingDate).then(res => setDayBookings(res.data.bookings));
        }
    }, [tab, bookingDate]);

    if (loading) return <div className="loading-wrap"><div className="spinner" /></div>;

    const batchPieData = analytics?.batchStats?.map(b => ({
        name: b.batch_name, value: b.bookings
    })) || [];

    const squadData = analytics?.squadStats?.slice(0, 8) || [];

    return (
        <div>
            <div className="page-header">
                <h1>⚙️ Admin Panel</h1>
                <p>Manage users, view analytics, and track attendance</p>
            </div>

            <div className="tabs">
                {['analytics', 'users', 'attendance'].map(t => (
                    <button key={t} className={`tab-btn ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
                        {t === 'analytics' ? '📊 Analytics' : t === 'users' ? '👥 Users' : '📅 Attendance'}
                    </button>
                ))}
            </div>

            {tab === 'analytics' && analytics && (
                <div>
                    <div className="stats-grid">
                        <div className="stat-card blue">
                            <div className="stat-label">Total Seats (30d)</div>
                            <div className="stat-value blue">{analytics.seatStats.total_seats}</div>
                            <div className="stat-sub">Generated seats</div>
                        </div>
                        <div className="stat-card green">
                            <div className="stat-label">Booked (30d)</div>
                            <div className="stat-value green">{analytics.seatStats.booked_seats}</div>
                            <div className="stat-sub">{analytics.seatStats.utilization_percent}% utilization</div>
                        </div>
                        <div className="stat-card orange">
                            <div className="stat-label">Cancellations (30d)</div>
                            <div className="stat-value orange">{analytics.cancelStats.total_cancellations}</div>
                        </div>
                        <div className="stat-card purple">
                            <div className="stat-label">Total Employees</div>
                            <div className="stat-value purple">{users.length}</div>
                            <div className="stat-sub">Across 2 batches</div>
                        </div>
                    </div>

                    <div className="chart-grid">
                        <div className="card">
                            <div className="card-title">📈 Daily Bookings (Last 30 Days)</div>
                            <ResponsiveContainer width="100%" height={220}>
                                <BarChart data={analytics.dailyBookings.map(d => ({ ...d, date: format(parseISO(d.date), 'MMM d') }))}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#2d2d4e" />
                                    <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#6b7280' }} />
                                    <YAxis tick={{ fontSize: 10, fill: '#6b7280' }} />
                                    <Tooltip contentStyle={{ background: '#16213e', border: '1px solid #2d2d4e', borderRadius: 8, fontSize: 12 }} />
                                    <Bar dataKey="total_bookings" fill="#4f8ef7" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>

                        <div className="card">
                            <div className="card-title">🥧 Bookings by Batch</div>
                            <ResponsiveContainer width="100%" height={220}>
                                <PieChart>
                                    <Pie data={batchPieData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                                        {batchPieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                                    </Pie>
                                    <Tooltip contentStyle={{ background: '#16213e', border: '1px solid #2d2d4e', borderRadius: 8, fontSize: 12 }} />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <div className="card" style={{ marginTop: 20 }}>
                        <div className="card-title">🏆 Squad Attendance Leaders (Last 30 Days)</div>
                        <ResponsiveContainer width="100%" height={200}>
                            <BarChart data={squadData} layout="vertical">
                                <CartesianGrid strokeDasharray="3 3" stroke="#2d2d4e" />
                                <XAxis type="number" tick={{ fontSize: 10, fill: '#6b7280' }} />
                                <YAxis dataKey="squad_name" type="category" tick={{ fontSize: 10, fill: '#9ca3af' }} width={70} />
                                <Tooltip contentStyle={{ background: '#16213e', border: '1px solid #2d2d4e', borderRadius: 8, fontSize: 12 }} />
                                <Bar dataKey="bookings" fill="#10b981" radius={[0, 4, 4, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>

                    <div className="card" style={{ marginTop: 20 }}>
                        <div className="card-title">🥇 Top Booking Users</div>
                        <div className="table-container">
                            <table>
                                <thead><tr><th>Name</th><th>Batch</th><th>Squad</th><th>Bookings</th></tr></thead>
                                <tbody>
                                    {analytics.topUsers.map((u, i) => (
                                        <tr key={i}>
                                            <td>{u.name}</td>
                                            <td><span className={`badge badge-batch${u.batch_name.includes('1') ? '1' : '2'}`}>{u.batch_name}</span></td>
                                            <td>{u.squad_name}</td>
                                            <td><strong style={{ color: 'var(--accent-blue)' }}>{u.bookings}</strong></td>
                                        </tr>
                                    ))}
                                    {analytics.topUsers.length === 0 && <tr><td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 30 }}>No bookings in the last 30 days</td></tr>}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {tab === 'users' && (
                <div className="card">
                    <div className="card-title">👥 All Employees ({users.length})</div>
                    <div className="table-container">
                        <table>
                            <thead><tr><th>#</th><th>Name</th><th>Email</th><th>Batch</th><th>Squad</th><th>Role</th><th>Active Bookings</th></tr></thead>
                            <tbody>
                                {users.map((u, i) => (
                                    <tr key={u.id}>
                                        <td style={{ color: 'var(--text-muted)' }}>{i + 1}</td>
                                        <td>{u.name}</td>
                                        <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{u.email}</td>
                                        <td><span className={`badge badge-batch${u.batch_id}`}>{u.batch_name}</span></td>
                                        <td>{u.squad_name}</td>
                                        <td>
                                            {u.role === 'admin'
                                                ? <span className="badge badge-admin">Admin</span>
                                                : <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>Employee</span>}
                                        </td>
                                        <td><strong style={{ color: 'var(--accent-green)' }}>{u.active_bookings}</strong></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {tab === 'attendance' && (
                <div>
                    <div className="card" style={{ marginBottom: 20 }}>
                        <div className="card-title">📅 Daily Attendance Tracker</div>
                        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                            <input type="date" className="form-input" style={{ width: 'auto' }}
                                value={bookingDate} onChange={e => setBookingDate(e.target.value)} />
                            <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{dayBookings.length} bookings</span>
                        </div>
                    </div>
                    <div className="card">
                        <div className="table-container">
                            <table>
                                <thead><tr><th>#</th><th>Name</th><th>Batch</th><th>Squad</th><th>Seat Type</th><th>Booked At</th><th>Status</th></tr></thead>
                                <tbody>
                                    {dayBookings.map((b, i) => (
                                        <tr key={b.id}>
                                            <td style={{ color: 'var(--text-muted)' }}>{i + 1}</td>
                                            <td>{b.user_name}</td>
                                            <td><span className={`badge badge-batch${b.batch_name.includes('1') ? '1' : '2'}`}>{b.batch_name}</span></td>
                                            <td>{b.squad_name}</td>
                                            <td>
                                                <span style={{ color: b.seat_type === 'reserved' ? 'var(--accent-blue)' : 'var(--accent-green)', fontWeight: 600, fontSize: '0.8rem' }}>
                                                    {b.seat_type}
                                                </span>
                                            </td>
                                            <td style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                                                {b.booked_at ? format(parseISO(b.booked_at), 'h:mm a') : '—'}
                                            </td>
                                            <td><span className={`booking-status ${b.status}`}>{b.status}</span></td>
                                        </tr>
                                    ))}
                                    {dayBookings.length === 0 && <tr><td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 40 }}>No bookings found for this date</td></tr>}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
