import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { MapPin, Clock, Navigation } from 'lucide-react';

const RiderPage = () => {
    const [riderId] = useState(1); // Hardcoded for demo
    const [start, setStart] = useState('');
    const [dest, setDest] = useState('');
    const [currentRideId, setCurrentRideId] = useState(null);
    const [rideStatus, setRideStatus] = useState(null);
    const [driverDetails, setDriverDetails] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleBookRide = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const res = await api.bookRide(riderId, start, dest);
            setCurrentRideId(res.ride_id);
            setRideStatus('pending');
        } catch (err) {
            setError('Failed to book ride. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    // Poll for status
    useEffect(() => {
        let interval;
        if (currentRideId && rideStatus !== 'assigned') {
            interval = setInterval(async () => {
                try {
                    const statusRes = await api.getRideStatus(currentRideId);
                    setRideStatus(statusRes.status);
                    if (statusRes.driver) {
                        setDriverDetails(statusRes.driver);
                    }
                } catch (err) {
                    console.error("Polling error", err);
                }
            }, 2000);
        }
        return () => clearInterval(interval);
    }, [currentRideId, rideStatus]);

    return (
        <div className="container">
            <div className="animate-fade-in" style={{ maxWidth: '600px', margin: '0 auto' }}>
                <header style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ padding: '0.75rem', background: 'rgba(56, 189, 248, 0.1)', borderRadius: '12px' }}>
                        <MapPin color="#38bdf8" size={24} />
                    </div>
                    <div>
                        <h1>Rider Dashboard</h1>
                        <p className="text-muted">Welcome, Rider #{riderId}</p>
                    </div>
                </header>

                {!currentRideId ? (
                    <div className="card">
                        <h2 className="mb-4">Book a Ride</h2>
                        <form onSubmit={handleBookRide}>
                            <div className="mb-4">
                                <label className="text-sm text-muted" style={{ display: 'block', marginBottom: '0.5rem' }}>Pickup Location</label>
                                <input
                                    type="text"
                                    placeholder="e.g. Jayanagar"
                                    value={start}
                                    onChange={(e) => setStart(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="mb-4">
                                <label className="text-sm text-muted" style={{ display: 'block', marginBottom: '0.5rem' }}>Destination</label>
                                <input
                                    type="text"
                                    placeholder="e.g. Indiranagar"
                                    value={dest}
                                    onChange={(e) => setDest(e.target.value)}
                                    required
                                />
                            </div>

                            {error && <div style={{ color: 'var(--danger-color)', marginBottom: '1rem' }}>{error}</div>}

                            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
                                {loading ? 'Requesting...' : 'Request Ride'}
                            </button>
                        </form>
                    </div>
                ) : (
                    <div className="card animate-fade-in">
                        <div style={{ textAlign: 'center', padding: '2rem 0' }}>
                            {rideStatus === 'pending' ? (
                                <>
                                    <div className="mb-4">
                                        <Clock size={48} className="animate-pulse" color="#fbbf24" />
                                    </div>
                                    <h2>Finding your driver...</h2>
                                    <p className="text-muted">Please wait while we match you with the best driver.</p>
                                </>
                            ) : rideStatus === 'assigned' ? (
                                <>
                                    <div className="mb-4">
                                        <Navigation size={48} color="#22c55e" />
                                    </div>
                                    <h2>Driver Assigned!</h2>
                                    <div style={{ background: 'rgba(34, 197, 94, 0.1)', padding: '1rem', borderRadius: 'var(--radius)', marginTop: '1rem' }}>
                                        <h3 style={{ margin: 0 }}>{driverDetails?.name || 'Unknown Driver'}</h3>
                                        <p className="text-muted">is on the way to pick you up.</p>
                                    </div>
                                    <button
                                        className="btn btn-secondary"
                                        style={{ marginTop: '2rem' }}
                                        onClick={() => {
                                            setCurrentRideId(null);
                                            setRideStatus(null);
                                            setDriverDetails(null);
                                            setStart('');
                                            setDest('');
                                        }}
                                    >
                                        Book Another Ride
                                    </button>
                                </>
                            ) : (
                                <p>Status: {rideStatus}</p>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default RiderPage;
