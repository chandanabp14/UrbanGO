import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Car, Power, Navigation, CheckCircle, Play, MapPin, Clock, AlertTriangle, ChevronDown } from 'lucide-react';

const DriverPage = () => {
    const [driverId, setDriverId] = useState(1);
    const [isAvailable, setIsAvailable] = useState(false);
    const [location, setLocation] = useState({ lat: 12.9716, lon: 77.5946 });
    const [rides, setRides] = useState([]);
    const [reservationStatus, setReservationStatus] = useState(null);
    const [loading, setLoading] = useState(false);
    const [msg, setMsg] = useState('');

    const drivers = [
        { id: 1, name: 'Rajesh Kumar' },
        { id: 2, name: 'Amit Sharma' },
        { id: 3, name: 'Priya Singh' },
        { id: 4, name: 'Vikram Patel' },
        { id: 5, name: 'Anita Desai' }
    ];

    // Fetch assigned rides
    const fetchRides = async () => {
        try {
            const res = await api.getDriverRides(driverId);
            setRides(res.rides || []);
            setReservationStatus(res.reservation_status);
        } catch (err) {
            console.error("Error fetching rides", err);
        }
    };

    // Poll for new rides every 5 seconds when online
    useEffect(() => {
        let interval;
        if (isAvailable) {
            fetchRides(); // Initial fetch
            interval = setInterval(fetchRides, 5000);
        }
        return () => clearInterval(interval);
    }, [isAvailable, driverId]);

    // Reset state when switching drivers
    useEffect(() => {
        setIsAvailable(false);
        setRides([]);
        setReservationStatus(null);
        setMsg(`Switched to Driver #${driverId}`);
    }, [driverId]);

    const toggleStatus = async () => {
        setLoading(true);
        try {
            const newStatus = !isAvailable;
            await api.updateDriverStatus(driverId, newStatus);
            setIsAvailable(newStatus);
            setMsg(newStatus ? 'You are now ONLINE' : 'You are now OFFLINE');
            if (!newStatus) {
                setRides([]); // Clear rides when going offline
                setReservationStatus(null);
            }
        } catch (err) {
            console.error(err);
            setMsg('Error updating status');
        } finally {
            setLoading(false);
        }
    };

    const updateLocation = async () => {
        setLoading(true);
        try {
            // Simulate a small move
            const newLat = location.lat + (Math.random() - 0.5) * 0.01;
            const newLon = location.lon + (Math.random() - 0.5) * 0.01;

            await api.updateDriverLocation(driverId, newLat, newLon);
            setLocation({ lat: newLat, lon: newLon });
            setMsg('Location updated successfully');
        } catch (err) {
            console.error(err);
            setMsg('Error updating location');
        } finally {
            setLoading(false);
        }
    };

    const handleRideAction = async (rideId, action) => {
        setLoading(true);
        try {
            await api.updateRideStatus(rideId, action);
            setMsg(`Ride ${action === 'accepted' ? 'accepted' : action === 'in_progress' ? 'started' : 'completed'}!`);
            await fetchRides(); // Refresh ride list
        } catch (err) {
            console.error(err);
            setMsg(`Error ${action}ing ride`);
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'assigned': return '#fbbf24';
            case 'accepted': return '#38bdf8';
            case 'in_progress': return '#22c55e';
            default: return '#94a3b8';
        }
    };

    return (
        <div className="container">
            <div className="animate-fade-in" style={{ maxWidth: '800px', margin: '0 auto' }}>
                <header style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div style={{ padding: '0.75rem', background: 'rgba(34, 197, 94, 0.1)', borderRadius: '12px' }}>
                            <Car color="#22c55e" size={24} />
                        </div>
                        <div>
                            <h1>Driver Dashboard</h1>
                            <p className="text-muted">Manage your rides and availability</p>
                        </div>
                    </div>

                    {/* Driver Selector */}
                    <div style={{ position: 'relative' }}>
                        <select
                            value={driverId}
                            onChange={(e) => setDriverId(parseInt(e.target.value))}
                            style={{
                                padding: '0.5rem 2rem 0.5rem 1rem',
                                borderRadius: '8px',
                                background: 'var(--card-bg)',
                                border: '1px solid var(--border-color)',
                                color: 'var(--text-primary)',
                                appearance: 'none',
                                cursor: 'pointer',
                                fontWeight: '600'
                            }}
                        >
                            {drivers.map(d => (
                                <option key={d.id} value={d.id}>{d.name} (#{d.id})</option>
                            ))}
                        </select>
                        <ChevronDown size={16} style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: 'var(--text-secondary)' }} />
                    </div>
                </header>

                {/* Status Card */}
                <div className="card mb-4">
                    <div className="flex justify-between items-center mb-4">
                        <div>
                            <h2 style={{ margin: 0 }}>Status</h2>
                            <p className="text-muted">Current availability</p>
                        </div>
                        <div style={{
                            padding: '0.5rem 1rem',
                            borderRadius: '999px',
                            background: isAvailable ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                            color: isAvailable ? '#22c55e' : '#ef4444',
                            fontWeight: '600'
                        }}>
                            {isAvailable ? 'ONLINE' : 'OFFLINE'}
                        </div>
                    </div>

                    <button
                        className={`btn ${isAvailable ? 'btn-secondary' : 'btn-primary'}`}
                        style={{ width: '100%', borderColor: isAvailable ? 'var(--danger-color)' : '' }}
                        onClick={toggleStatus}
                        disabled={loading}
                    >
                        <Power size={18} />
                        {isAvailable ? 'Go Offline' : 'Go Online'}
                    </button>
                </div>

                {/* Location Card */}
                <div className="card mb-4">
                    <div className="flex justify-between items-center mb-4">
                        <div>
                            <h2 style={{ margin: 0 }}>Location</h2>
                            <p className="text-muted">
                                {location.lat.toFixed(4)}, {location.lon.toFixed(4)}
                            </p>
                        </div>
                    </div>

                    <button
                        className="btn btn-secondary"
                        style={{ width: '100%' }}
                        onClick={updateLocation}
                        disabled={loading}
                    >
                        <Navigation size={18} />
                        Update Location (Simulate Move)
                    </button>
                </div>

                {/* Reservation Banner */}
                {reservationStatus?.reserved && (
                    <div className="animate-fade-in" style={{
                        background: 'rgba(251, 191, 36, 0.1)',
                        padding: '1.5rem',
                        borderRadius: 'var(--radius)',
                        marginBottom: '1.5rem',
                        border: '1px solid rgba(251, 191, 36, 0.3)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '1rem'
                    }}>
                        <div style={{ padding: '0.75rem', background: 'rgba(251, 191, 36, 0.2)', borderRadius: '50%' }}>
                            <AlertTriangle color="#fbbf24" size={24} />
                        </div>
                        <div>
                            <h3 style={{ color: '#fbbf24', margin: 0, marginBottom: '0.25rem' }}>
                                Priority Mode Active
                            </h3>
                            <p className="text-sm text-muted" style={{ margin: 0 }}>
                                You are reserved for a Commute Pass ride starting in <strong>{reservationStatus.minutes_until} minutes</strong>. Other rides are temporarily hidden.
                            </p>
                        </div>
                    </div>
                )}

                {/* Assigned Rides */}
                {isAvailable && (
                    <div className="card">
                        <h2 className="mb-4">Assigned Rides ({rides.length})</h2>

                        {rides.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                                <Car size={48} style={{ opacity: 0.3, margin: '0 auto 1rem' }} />
                                <p>No rides assigned yet. Waiting for requests...</p>
                            </div>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                {rides.map(ride => (
                                    <div
                                        key={ride.ride_id}
                                        className="animate-fade-in"
                                        style={{
                                            padding: '1.5rem',
                                            background: ride.is_commute ? 'rgba(129, 140, 248, 0.05)' : 'rgba(255, 255, 255, 0.03)',
                                            borderRadius: 'var(--radius)',
                                            border: ride.is_commute ? '1px solid rgba(129, 140, 248, 0.3)' : `1px solid ${getStatusColor(ride.status)}40`,
                                            position: 'relative',
                                            overflow: 'hidden'
                                        }}
                                    >
                                        {ride.is_commute && (
                                            <div style={{
                                                position: 'absolute',
                                                top: 0,
                                                right: 0,
                                                background: '#818cf8',
                                                color: 'white',
                                                fontSize: '0.7rem',
                                                fontWeight: 'bold',
                                                padding: '0.25rem 0.75rem',
                                                borderBottomLeftRadius: '8px'
                                            }}>
                                                PRIORITY
                                            </div>
                                        )}

                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                                            <div>
                                                <h3 style={{ margin: 0, marginBottom: '0.5rem' }}>Ride #{ride.ride_id}</h3>
                                                <p className="text-sm text-muted">Rider: {ride.rider_name}</p>
                                                {ride.is_commute && (
                                                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                                                        <span style={{
                                                            fontSize: '0.75rem',
                                                            padding: '0.25rem 0.5rem',
                                                            background: 'rgba(129, 140, 248, 0.2)',
                                                            color: '#818cf8',
                                                            borderRadius: '4px',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            gap: '0.25rem'
                                                        }}>
                                                            <Clock size={12} />
                                                            Commute Pass
                                                        </span>
                                                        {ride.scheduled_time && (
                                                            <span style={{
                                                                fontSize: '0.75rem',
                                                                padding: '0.25rem 0.5rem',
                                                                background: 'rgba(251, 191, 36, 0.2)',
                                                                color: '#fbbf24',
                                                                borderRadius: '4px'
                                                            }}>
                                                                Scheduled: {ride.scheduled_time}
                                                            </span>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                            <div style={{
                                                padding: '0.5rem 0.75rem',
                                                borderRadius: '999px',
                                                background: `${getStatusColor(ride.status)}20`,
                                                color: getStatusColor(ride.status),
                                                fontSize: '0.875rem',
                                                fontWeight: '600',
                                                textTransform: 'capitalize'
                                            }}>
                                                {ride.status.replace('_', ' ')}
                                            </div>
                                        </div>

                                        <div style={{ marginBottom: '1rem' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                                                <MapPin size={16} color="#38bdf8" />
                                                <span className="text-sm"><strong>Pickup:</strong> {ride.pickup}</span>
                                            </div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                <MapPin size={16} color="#22c55e" />
                                                <span className="text-sm"><strong>Drop:</strong> {ride.destination}</span>
                                            </div>
                                        </div>

                                        {/* Action Buttons */}
                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                            {ride.status === 'assigned' && (
                                                <button
                                                    className="btn btn-primary"
                                                    style={{ flex: 1 }}
                                                    onClick={() => handleRideAction(ride.ride_id, 'accepted')}
                                                    disabled={loading}
                                                >
                                                    <CheckCircle size={16} />
                                                    Accept Ride
                                                </button>
                                            )}
                                            {ride.status === 'accepted' && (
                                                <button
                                                    className="btn btn-primary"
                                                    style={{ flex: 1, background: '#22c55e' }}
                                                    onClick={() => handleRideAction(ride.ride_id, 'in_progress')}
                                                    disabled={loading}
                                                >
                                                    <Play size={16} />
                                                    Start Ride
                                                </button>
                                            )}
                                            {ride.status === 'in_progress' && (
                                                <button
                                                    className="btn btn-primary"
                                                    style={{ flex: 1, background: '#fbbf24' }}
                                                    onClick={() => handleRideAction(ride.ride_id, 'completed')}
                                                    disabled={loading}
                                                >
                                                    <CheckCircle size={16} />
                                                    Complete Ride
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {msg && (
                    <div className="animate-fade-in" style={{ marginTop: '1rem', textAlign: 'center', color: 'var(--accent-color)' }}>
                        {msg}
                    </div>
                )}
            </div>
        </div>
    );
};

export default DriverPage;
