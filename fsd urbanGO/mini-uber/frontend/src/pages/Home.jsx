import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Car, MapPin, Calendar } from 'lucide-react';

const Home = () => {
    const navigate = useNavigate();

    return (
        <div className="container" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <div className="animate-fade-in" style={{ textAlign: 'center', marginBottom: '3rem' }}>
                <h1 style={{ fontSize: '3rem', background: 'linear-gradient(to right, #38bdf8, #818cf8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                    UrbanGO
                </h1>
                <p className="text-muted" style={{ fontSize: '1.25rem' }}>Next-gen ride sharing simulation</p>
            </div>

            <div className="grid" style={{ width: '100%', maxWidth: '1000px', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem' }}>
                <div
                    className="card"
                    style={{ cursor: 'pointer', transition: 'transform 0.2s', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', textAlign: 'center' }}
                    onClick={() => navigate('/rider')}
                    onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.02)'}
                    onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                >
                    <div style={{ padding: '1rem', background: 'rgba(56, 189, 248, 0.1)', borderRadius: '50%' }}>
                        <MapPin size={48} color="#38bdf8" />
                    </div>
                    <h2>Rider</h2>
                    <p className="text-muted">Book on-demand rides and track your journey in real-time.</p>
                    <button className="btn btn-primary" style={{ width: '100%' }}>Book a Ride</button>
                </div>

                <div
                    className="card"
                    style={{ cursor: 'pointer', transition: 'transform 0.2s', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', textAlign: 'center' }}
                    onClick={() => navigate('/commute-pass')}
                    onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.02)'}
                    onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                >
                    <div style={{ padding: '1rem', background: 'rgba(129, 140, 248, 0.1)', borderRadius: '50%' }}>
                        <Calendar size={48} color="#818cf8" />
                    </div>
                    <h2>Commute Pass</h2>
                    <p className="text-muted">Subscribe to daily scheduled rides with fixed pricing.</p>
                    <button className="btn btn-secondary" style={{ width: '100%', borderColor: '#818cf8', color: '#818cf8' }}>Get Pass</button>
                </div>

                <div
                    className="card"
                    style={{ cursor: 'pointer', transition: 'transform 0.2s', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', textAlign: 'center' }}
                    onClick={() => navigate('/driver')}
                    onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.02)'}
                    onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                >
                    <div style={{ padding: '1rem', background: 'rgba(34, 197, 94, 0.1)', borderRadius: '50%' }}>
                        <Car size={48} color="#22c55e" />
                    </div>
                    <h2>Driver</h2>
                    <p className="text-muted">Go online, manage availability, and accept rides.</p>
                    <button className="btn btn-secondary" style={{ width: '100%' }}>Enter as Driver</button>
                </div>
            </div>
        </div>
    );
};

export default Home;
