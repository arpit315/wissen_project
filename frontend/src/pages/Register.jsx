import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../api';

export default function Register() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({ name: '', email: '', password: '', batch_id: '', squad_id: '' });
    const [batches, setBatches] = useState([]);
    const [squads, setSquads] = useState([]);
    const [filteredSquads, setFilteredSquads] = useState([]);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        // Uses public /api/auth/batches-squads — no token needed
        authAPI.getBatchesSquads().then(res => {
            setBatches(res.data.batches);
            setSquads(res.data.squads);
        }).catch(err => {
            console.error('Failed to load batches/squads:', err);
        });
    }, []);

    useEffect(() => {
        if (form.batch_id) {
            setFilteredSquads(squads.filter(s => s.batch_id === parseInt(form.batch_id)));
            setForm(f => ({ ...f, squad_id: '' }));
        }
    }, [form.batch_id, squads]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(''); setLoading(true);
        try {
            const res = await authAPI.register(form);
            login(res.data.token, res.data.user);
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card">
                <div className="auth-logo">
                    <h1>🏢 SeatBook</h1>
                    <p>Create your account</p>
                </div>
                {error && <div className="auth-error">⚠️ {error}</div>}
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">Full Name</label>
                        <input className="form-input" placeholder="John Doe"
                            value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Email Address</label>
                        <input className="form-input" type="email" placeholder="you@wissen.com"
                            value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Password</label>
                        <input className="form-input" type="password" placeholder="Min 6 characters"
                            value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required minLength={6} />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                        <div className="form-group">
                            <label className="form-label">Batch</label>
                            <select className="form-select"
                                value={form.batch_id} onChange={e => setForm({ ...form, batch_id: e.target.value })} required>
                                <option value="">Select Batch</option>
                                {batches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                            </select>
                        </div>
                        <div className="form-group">
                            <label className="form-label">Squad</label>
                            <select className="form-select"
                                value={form.squad_id} onChange={e => setForm({ ...form, squad_id: e.target.value })} required disabled={!form.batch_id}>
                                <option value="">Select Squad</option>
                                {filteredSquads.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                            </select>
                        </div>
                    </div>
                    <button className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
                        {loading ? 'Creating account...' : '✨ Create Account'}
                    </button>
                </form>
                <div className="auth-link">Already have an account? <Link to="/login">Sign in</Link></div>
            </div>
        </div>
    );
}
