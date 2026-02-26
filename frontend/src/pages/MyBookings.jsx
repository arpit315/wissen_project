import { useState, useEffect } from 'react';
import { bookingsAPI } from '../api';
import { format, parseISO } from 'date-fns';

export default function MyBookings() {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        bookingsAPI.getMyBookings().then(res => setBookings(res.data)).finally(() => setLoading(false));
    }, []);

    const active = bookings.filter(b => b.status === 'active');
    const cancelled = bookings.filter(b => b.status === 'cancelled');

    const BookingItem = ({ b }) => {
        const d = parseISO(b.date);
        return (
            <div className="booking-item">
                <div className="booking-date">
                    <div style={{ fontSize: '1.3rem', fontWeight: 800, lineHeight: 1 }}>{format(d, 'd')}</div>
                    <div className="month">{format(d, 'MMM')}</div>
                </div>
                <div className="booking-info">
                    <div className={`seat-type ${b.seat_type}`}>💺 {b.seat_type === 'reserved' ? '🔵 Reserved Seat' : '🟢 Buffer Seat'}</div>
                    <div className="booked-at">{format(d, 'EEEE')} · Booked at {b.booked_at ? format(parseISO(b.booked_at), 'MMM d, h:mm a') : '—'}</div>
                </div>
                <span className={`booking-status ${b.status}`}>{b.status}</span>
            </div>
        );
    };

    if (loading) return <div className="loading-wrap"><div className="spinner" /></div>;

    return (
        <div>
            <div className="page-header">
                <h1>📋 My Bookings</h1>
                <p>Your complete seat booking history</p>
            </div>
            <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: 24 }}>
                <div className="stat-card blue">
                    <div className="stat-label">Total Bookings</div>
                    <div className="stat-value blue">{bookings.length}</div>
                </div>
                <div className="stat-card green">
                    <div className="stat-label">Active</div>
                    <div className="stat-value green">{active.length}</div>
                </div>
                <div className="stat-card orange">
                    <div className="stat-label">Cancelled</div>
                    <div className="stat-value orange">{cancelled.length}</div>
                </div>
            </div>

            {active.length > 0 && (
                <div className="card" style={{ marginBottom: 20 }}>
                    <div className="card-title">✅ Upcoming & Active Bookings</div>
                    <div className="booking-list">
                        {active.map(b => <BookingItem key={b.id} b={b} />)}
                    </div>
                </div>
            )}
            {cancelled.length > 0 && (
                <div className="card">
                    <div className="card-title">❌ Cancelled Bookings</div>
                    <div className="booking-list">
                        {cancelled.map(b => <BookingItem key={b.id} b={b} />)}
                    </div>
                </div>
            )}
            {bookings.length === 0 && (
                <div className="card" style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-muted)' }}>
                    <div style={{ fontSize: '3rem', marginBottom: 12 }}>🗑️</div>
                    <p>No bookings yet. Head to the Dashboard to book a seat!</p>
                </div>
            )}
        </div>
    );
}
