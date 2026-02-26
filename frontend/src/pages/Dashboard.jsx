import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { seatsAPI, bookingsAPI } from '../api';
import { format, parseISO } from 'date-fns';
import toast from 'react-hot-toast';

const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function Dashboard() {
    const { user } = useAuth();
    const [calendar, setCalendar] = useState([]);
    const [selectedDate, setSelectedDate] = useState(null);
    const [availability, setAvailability] = useState(null);
    const [booking, setBooking] = useState(false);
    const [loadingCal, setLoadingCal] = useState(true);
    const [loadingAvail, setLoadingAvail] = useState(false);
    const [notification, setNotification] = useState(null);

    const loadCalendar = useCallback(async () => {
        setLoadingCal(true);
        try {
            const res = await seatsAPI.getCalendar(2);
            setCalendar(res.data.calendar);
            // Auto-select today or first scheduled day
            const today = format(new Date(), 'yyyy-MM-dd');
            const todayEntry = res.data.calendar.find(d => d.date === today);
            const firstScheduled = res.data.calendar.find(d => d.isUserScheduled);
            handleSelectDate((todayEntry || firstScheduled || res.data.calendar[0])?.date);
        } finally {
            setLoadingCal(false);
        }
    }, []);

    useEffect(() => { loadCalendar(); }, [loadCalendar]);

    const handleSelectDate = async (date) => {
        if (!date) return;
        setSelectedDate(date);
        setLoadingAvail(true);
        try {
            const res = await seatsAPI.getAvailability(date);
            setAvailability(res.data);
            // Show buffer notification
            if (res.data.bookingMessage?.includes('3:00 PM')) {
                setNotification(res.data.bookingMessage);
            } else {
                setNotification(null);
            }
        } finally {
            setLoadingAvail(false);
        }
    };

    const handleBook = async () => {
        if (!selectedDate || !availability?.canBook) return;
        setBooking(true);
        try {
            await bookingsAPI.book(selectedDate);
            toast.success('🎉 Seat booked successfully!');
            await handleSelectDate(selectedDate);
            await loadCalendar();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Booking failed');
        } finally {
            setBooking(false);
        }
    };

    const handleCancel = async () => {
        if (!availability?.userBooking) return;
        setBooking(true);
        try {
            await bookingsAPI.cancel(availability.userBooking.booking_id);
            toast.success('Booking cancelled');
            await handleSelectDate(selectedDate);
            await loadCalendar();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Cancel failed');
        } finally {
            setBooking(false);
        }
    };

    // Build seat grid
    const buildSeats = (avail) => {
        if (!avail) return [];
        const seats = [];
        const userBooking = avail.userBooking;

        // Reserved seats
        for (let i = 0; i < 10; i++) {
            const isBooked = i < avail.availability.reserved.booked;
            seats.push({ type: 'reserved', status: isBooked ? 'booked' : 'available', index: i + 1 });
        }
        // Buffer seats
        for (let i = 0; i < 10; i++) {
            const isBooked = i < avail.availability.buffer.booked;
            seats.push({ type: 'buffer', status: isBooked ? 'booked' : 'available', index: i + 1 });
        }
        return seats;
    };

    const seats = buildSeats(availability);
    const reservedSeats = seats.filter(s => s.type === 'reserved');
    const bufferSeats = seats.filter(s => s.type === 'buffer');

    function CalDay({ day }) {
        const d = parseISO(day.date);
        const isSelected = selectedDate === day.date;
        let cls = `cal-day ${day.status}`;
        if (day.isBooked) cls += ' booked-day';
        if (isSelected) cls += ' selected';

        return (
            <div className={cls} onClick={() => handleSelectDate(day.date)}>
                <div className="cal-date">{format(d, 'd')}</div>
                <div className="cal-dow">{DOW[d.getDay()]}</div>
                <div className="cal-batch" style={{ color: day.isUserScheduled ? 'var(--accent-blue)' : 'var(--text-muted)' }}>
                    {day.isUserScheduled ? '✅ Your Day' : `Batch ${day.scheduledBatch}`}
                </div>
                <div className="cal-avail">
                    {day.availability.reserved.available + day.availability.buffer.available} seats
                </div>
                {day.isBooked && <div className="cal-booked-badge">Booked</div>}
            </div>
        );
    }

    return (
        <div>
            <div className="page-header">
                <h1>🏠 Dashboard</h1>
                <p>Welcome back, <strong>{user?.name}</strong> — {user?.batch_name} · {user?.squad_name}</p>
            </div>

            {notification && (
                <div className="notification-banner">
                    🔔 {notification}
                </div>
            )}

            <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3,1fr)', marginBottom: 24 }}>
                <div className="stat-card blue">
                    <div className="stat-label">Reserved Available</div>
                    <div className="stat-value blue">{availability?.availability?.reserved?.available ?? '—'}</div>
                    <div className="stat-sub">of 10 seats</div>
                </div>
                <div className="stat-card green">
                    <div className="stat-label">Buffer Available</div>
                    <div className="stat-value green">{availability?.availability?.buffer?.available ?? '—'}</div>
                    <div className="stat-sub">of 10 seats</div>
                </div>
                <div className="stat-card purple">
                    <div className="stat-label">Your Status</div>
                    <div className="stat-value purple" style={{ fontSize: '1.2rem', marginTop: 10 }}>
                        {availability?.userBooking ? '✅ Booked' : availability?.canBook ? '🟢 Can Book' : '🔴 Not Eligible'}
                    </div>
                    <div className="stat-sub">{selectedDate ? format(parseISO(selectedDate), 'EEE, MMM d') : '—'}</div>
                </div>
            </div>

            {/* Calendar */}
            <div className="card" style={{ marginBottom: 20 }}>
                <div className="card-title">📅 Schedule Calendar <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 400 }}>— 2 weeks</span></div>
                {loadingCal ? <div className="loading-wrap"><div className="spinner" /></div> : (
                    <>
                        <div style={{ marginBottom: 10 }}>
                            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', fontSize: '0.74rem' }}>
                                <span style={{ color: 'var(--accent-blue)' }}>■ Your scheduled day</span>
                                <span style={{ color: 'var(--accent-orange)' }}>■ Buffer pending (opens at 3 PM)</span>
                                <span style={{ color: 'var(--accent-green)' }}>■ Buffer open</span>
                                <span style={{ color: 'var(--text-muted)' }}>■ Other batch's day</span>
                            </div>
                        </div>
                        <div className="calendar-grid">
                            {calendar.map(day => <CalDay key={day.date} day={day} />)}
                        </div>
                    </>
                )}
            </div>

            {/* Seat detail for selected date */}
            {selectedDate && (
                <div className="two-col">
                    <div className="card">
                        <div className="card-title">🪑 Seat Status — {selectedDate ? format(parseISO(selectedDate), 'EEEE, MMM d') : ''}</div>
                        {loadingAvail ? <div className="loading-wrap"><div className="spinner" /></div> : availability ? (
                            <>
                                <div className={`msg-box ${availability.canBook ? 'success' : availability.bookingMessage?.includes('3:00 PM') ? 'warning' : 'info'}`}>
                                    {availability.canBook ? '✅' : 'ℹ️'} {availability.bookingMessage}
                                </div>
                                <div className="seat-type-label">Reserved Seats (Scheduled Batch)</div>
                                <div className="seat-grid">
                                    {reservedSeats.map((s, i) => {
                                        const isMyBooking = availability.userBooking?.seat_type === 'reserved' && i === 0 && availability.userBooking;
                                        let cls = 'seat';
                                        if (isMyBooking) cls += ' my-seat';
                                        else if (s.status === 'booked') cls += ' booked';
                                        else cls += ' available-reserved';
                                        return (
                                            <div key={i} className={cls}>
                                                <div className="seat-icon">{isMyBooking ? '⭐' : s.status === 'booked' ? '🔒' : '💺'}</div>
                                                <div>R{s.index}</div>
                                            </div>
                                        );
                                    })}
                                </div>
                                <div className="seat-type-label">Buffer Seats (Open Access)</div>
                                <div className="seat-grid">
                                    {bufferSeats.map((s, i) => {
                                        const isMyBooking = availability.userBooking?.seat_type === 'buffer' && i === 0;
                                        let cls = 'seat';
                                        if (isMyBooking) cls += ' my-seat';
                                        else if (s.status === 'booked') cls += ' booked';
                                        else cls += ' available-buffer';
                                        return (
                                            <div key={i} className={cls}>
                                                <div className="seat-icon">{isMyBooking ? '⭐' : s.status === 'booked' ? '🔒' : '💺'}</div>
                                                <div>B{s.index}</div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </>
                        ) : null}
                    </div>

                    <div className="card">
                        <div className="card-title">📋 Booking Actions</div>
                        {loadingAvail ? <div className="loading-wrap"><div className="spinner" /></div> : availability ? (
                            <div>
                                <div style={{ marginBottom: 20 }}>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, fontSize: '0.84rem' }}>
                                        {[
                                            ['Date', selectedDate ? format(parseISO(selectedDate), 'EEE, MMM d, yyyy') : ''],
                                            ['Scheduled Batch', `Batch ${availability.scheduledBatch}`],
                                            ['Your Batch', `Batch ${availability.userBatchId} ${availability.isUserScheduled ? '(Scheduled ✅)' : '(Other)'}`],
                                            ['Reserved', `${availability.availability.reserved.available}/10 available`],
                                            ['Buffer', `${availability.availability.buffer.available}/10 available`],
                                            ['Total Available', `${availability.totalAvailable}/20`],
                                        ].map(([k, v]) => (
                                            <div key={k} style={{ background: 'var(--bg-secondary)', borderRadius: 8, padding: '10px 12px' }}>
                                                <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{k}</div>
                                                <div style={{ fontSize: '0.88rem', fontWeight: 600, marginTop: 4 }}>{v}</div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {availability.userBooking ? (
                                    <div>
                                        <div className="msg-box success">
                                            ✅ You have a <strong>{availability.userBooking.seat_type}</strong> seat booked for this day.
                                        </div>
                                        <button className="btn btn-danger" style={{ width: '100%' }} onClick={handleCancel} disabled={booking}>
                                            {booking ? 'Cancelling...' : '❌ Cancel Booking'}
                                        </button>
                                    </div>
                                ) : (
                                    <button className="btn btn-primary" style={{ width: '100%' }}
                                        onClick={handleBook} disabled={!availability.canBook || booking}>
                                        {booking ? 'Booking...' : availability.canBook ? '🎯 Book a Seat' : '🔒 Booking Unavailable'}
                                    </button>
                                )}
                            </div>
                        ) : null}
                    </div>
                </div>
            )}
        </div>
    );
}
