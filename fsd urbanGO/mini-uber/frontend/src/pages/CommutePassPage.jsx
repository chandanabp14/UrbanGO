import React, { useState } from 'react';
import api from '../services/api';
import { Calendar, MapPin, Clock, CheckCircle, User, Phone, AlertCircle, Users, Star } from 'lucide-react';

const CommutePassPage = () => {
    const [riderId] = useState(1); // Hardcoded for demo
    const [step, setStep] = useState('personal'); // 'personal', 'booking', 'subscribed'

    const [personalData, setPersonalData] = useState({
        name: '',
        phone: '',
        allowCommunication: false
    });

    const [bookingData, setBookingData] = useState({
        pickup_loc: '',
        drop_loc: '',
        pickup_time: '',
        pickup_period: 'AM',
        return_time: '',
        return_period: 'PM',
        allowPooling: false,
        favoriteDriverId: ''
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [simulateMsg, setSimulateMsg] = useState('');

    // Mock driver list for favorite selection
    const availableDrivers = [
        { id: 1, name: 'Rajesh Kumar' },
        { id: 2, name: 'Amit Sharma' },
        { id: 3, name: 'Priya Singh' },
        { id: 4, name: 'Vikram Patel' },
        { id: 5, name: 'Anita Desai' }
    ];

    const handlePersonalSubmit = (e) => {
        e.preventDefault();
        if (!personalData.allowCommunication) {
            setError('You must allow communication to subscribe to Commute Pass');
            return;
        }
        setError('');
        setStep('booking');
    };

    const handleBookingSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            // Convert 12-hour format to 24-hour format for backend
            const convertTo24Hour = (time, period) => {
                let [hours, minutes] = time.split(':');
                hours = parseInt(hours);
                if (period === 'PM' && hours !== 12) hours += 12;
                if (period === 'AM' && hours === 12) hours = 0;
                return `${hours.toString().padStart(2, '0')}:${minutes}`;
            };

            await api.subscribeCommute({
                rider_id: riderId,
                pickup_loc: bookingData.pickup_loc,
                drop_loc: bookingData.drop_loc,
                pickup_time: convertTo24Hour(bookingData.pickup_time, bookingData.pickup_period),
                return_time: convertTo24Hour(bookingData.return_time, bookingData.return_period),
                favorite_driver_id: bookingData.favoriteDriverId ? parseInt(bookingData.favoriteDriverId) : null
            });
            setStep('subscribed');
        } catch (err) {
            setError('Failed to subscribe. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleSimulateDailyRides = async () => {
        setLoading(true);
        setSimulateMsg('');
        try {
            const res = await api.generateDailyRides();
            setSimulateMsg(res.message || 'Daily rides generated successfully!');
        } catch (err) {
            setSimulateMsg('Error generating rides.');
        } finally {
            setLoading(false);
        }
    };

    const formatTime12Hour = (time24, period) => {
        if (!time24) return '';
        let [hours, minutes] = time24.split(':');
        hours = parseInt(hours);
        if (hours === 0) hours = 12;
        else if (hours > 12) hours -= 12;
        return `${hours}:${minutes} ${period}`;
    };

    return (
        <div className="container">
            <div className="animate-fade-in" style={{ maxWidth: '700px', margin: '0 auto' }}>
                <header style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ padding: '0.75rem', background: 'rgba(129, 140, 248, 0.1)', borderRadius: '12px' }}>
                        <Calendar color="#818cf8" size={24} />
                    </div>
                    <div>
                        <h1>Commute Pass</h1>
                        <p className="text-muted">Subscribe to daily scheduled rides</p>
                    </div>
                </header>

                {/* Progress Indicator */}
                {step !== 'subscribed' && (
                    <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginBottom: '2rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <div style={{
                                width: '32px',
                                height: '32px',
                                borderRadius: '50%',
                                background: step === 'personal' ? 'var(--accent-color)' : 'rgba(56, 189, 248, 0.3)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontWeight: '600'
                            }}>1</div>
                            <span className={step === 'personal' ? '' : 'text-muted'}>Personal Details</span>
                        </div>
                        <div style={{ width: '40px', height: '2px', background: 'var(--border-color)', alignSelf: 'center' }}></div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <div style={{
                                width: '32px',
                                height: '32px',
                                borderRadius: '50%',
                                background: step === 'booking' ? 'var(--accent-color)' : 'rgba(56, 189, 248, 0.3)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontWeight: '600'
                            }}>2</div>
                            <span className={step === 'booking' ? '' : 'text-muted'}>Booking Details</span>
                        </div>
                    </div>
                )}

                {/* Step 1: Personal Details */}
                {step === 'personal' && (
                    <div className="card">
                        <h2 className="mb-4">Personal Information</h2>
                        <p className="text-muted" style={{ marginBottom: '1.5rem' }}>
                            We need your details to set up your Commute Pass subscription.
                        </p>

                        <form onSubmit={handlePersonalSubmit}>
                            <div className="mb-4">
                                <label className="text-sm text-muted" style={{ display: 'block', marginBottom: '0.5rem' }}>
                                    <User size={16} style={{ display: 'inline', marginRight: '0.5rem' }} />
                                    Full Name *
                                </label>
                                <input
                                    type="text"
                                    placeholder="Enter your full name"
                                    value={personalData.name}
                                    onChange={(e) => setPersonalData({ ...personalData, name: e.target.value })}
                                    required
                                />
                            </div>

                            <div className="mb-4">
                                <label className="text-sm text-muted" style={{ display: 'block', marginBottom: '0.5rem' }}>
                                    <Phone size={16} style={{ display: 'inline', marginRight: '0.5rem' }} />
                                    Phone Number *
                                </label>
                                <input
                                    type="tel"
                                    placeholder="+91 XXXXX XXXXX"
                                    value={personalData.phone}
                                    onChange={(e) => setPersonalData({ ...personalData, phone: e.target.value })}
                                    pattern="[0-9+\s-]+"
                                    required
                                />
                            </div>

                            <div className="mb-4" style={{ background: 'rgba(56, 189, 248, 0.05)', padding: '1rem', borderRadius: 'var(--radius)', border: '1px solid var(--border-color)' }}>
                                <label style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', cursor: 'pointer' }}>
                                    <input
                                        type="checkbox"
                                        checked={personalData.allowCommunication}
                                        onChange={(e) => setPersonalData({ ...personalData, allowCommunication: e.target.checked })}
                                        style={{ marginTop: '0.25rem', width: '18px', height: '18px' }}
                                        required
                                    />
                                    <span className="text-sm">
                                        I give permission to UrbanGO to call or send text messages regarding my commute schedule, driver assignments, and service updates. *
                                    </span>
                                </label>
                            </div>

                            {error && <div style={{ color: 'var(--danger-color)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <AlertCircle size={16} />
                                {error}
                            </div>}

                            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                                Continue to Booking Details
                            </button>
                        </form>
                    </div>
                )}

                {/* Step 2: Booking Details */}
                {step === 'booking' && (
                    <div className="card">
                        <h2 className="mb-4">Commute Schedule</h2>
                        <p className="text-muted" style={{ marginBottom: '1.5rem' }}>
                            Set your daily pickup and drop-off locations and times. This schedule will be active for the rest of the month.
                        </p>

                        <form onSubmit={handleBookingSubmit}>
                            <div className="mb-4">
                                <label className="text-sm text-muted" style={{ display: 'block', marginBottom: '0.5rem' }}>
                                    <MapPin size={16} style={{ display: 'inline', marginRight: '0.5rem' }} />
                                    Pickup Location *
                                </label>
                                <input
                                    type="text"
                                    placeholder="e.g. Home, Koramangala"
                                    value={bookingData.pickup_loc}
                                    onChange={(e) => setBookingData({ ...bookingData, pickup_loc: e.target.value })}
                                    required
                                />
                            </div>

                            <div className="mb-4">
                                <label className="text-sm text-muted" style={{ display: 'block', marginBottom: '0.5rem' }}>
                                    <MapPin size={16} style={{ display: 'inline', marginRight: '0.5rem' }} />
                                    Drop Location *
                                </label>
                                <input
                                    type="text"
                                    placeholder="e.g. Office, Whitefield"
                                    value={bookingData.drop_loc}
                                    onChange={(e) => setBookingData({ ...bookingData, drop_loc: e.target.value })}
                                    required
                                />
                            </div>

                            <div className="mb-4">
                                <label className="text-sm text-muted" style={{ display: 'block', marginBottom: '0.5rem' }}>
                                    <Clock size={16} style={{ display: 'inline', marginRight: '0.5rem' }} />
                                    Morning Pickup Time *
                                </label>
                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                    <input
                                        type="time"
                                        value={bookingData.pickup_time}
                                        onChange={(e) => setBookingData({ ...bookingData, pickup_time: e.target.value })}
                                        style={{ flex: 1 }}
                                        required
                                    />
                                    <select
                                        value={bookingData.pickup_period}
                                        onChange={(e) => setBookingData({ ...bookingData, pickup_period: e.target.value })}
                                        style={{ width: '80px' }}
                                    >
                                        <option value="AM">AM</option>
                                        <option value="PM">PM</option>
                                    </select>
                                </div>
                            </div>

                            <div className="mb-4">
                                <label className="text-sm text-muted" style={{ display: 'block', marginBottom: '0.5rem' }}>
                                    <Clock size={16} style={{ display: 'inline', marginRight: '0.5rem' }} />
                                    Evening Return Time *
                                </label>
                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                    <input
                                        type="time"
                                        value={bookingData.return_time}
                                        onChange={(e) => setBookingData({ ...bookingData, return_time: e.target.value })}
                                        style={{ flex: 1 }}
                                        required
                                    />
                                    <select
                                        value={bookingData.return_period}
                                        onChange={(e) => setBookingData({ ...bookingData, return_period: e.target.value })}
                                        style={{ width: '80px' }}
                                    >
                                        <option value="AM">AM</option>
                                        <option value="PM">PM</option>
                                    </select>
                                </div>
                            </div>

                            {/* Ride Pooling Option */}
                            <div className="mb-4" style={{ background: 'rgba(129, 140, 248, 0.05)', padding: '1rem', borderRadius: 'var(--radius)', border: '1px solid var(--border-color)' }}>
                                <label style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', cursor: 'pointer' }}>
                                    <input
                                        type="checkbox"
                                        checked={bookingData.allowPooling}
                                        onChange={(e) => setBookingData({ ...bookingData, allowPooling: e.target.checked })}
                                        style={{ marginTop: '0.25rem', width: '18px', height: '18px' }}
                                    />
                                    <div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                                            <Users size={16} color="#818cf8" />
                                            <span className="text-sm" style={{ fontWeight: '600' }}>Enable Ride Pooling</span>
                                        </div>
                                        <span className="text-sm text-muted">
                                            I'm okay with sharing my ride with other passengers heading to the same location. This helps reduce costs and environmental impact.
                                        </span>
                                    </div>
                                </label>
                            </div>

                            {/* Favorite Driver Selection */}
                            <div className="mb-4">
                                <label className="text-sm text-muted" style={{ display: 'block', marginBottom: '0.5rem' }}>
                                    <Star size={16} style={{ display: 'inline', marginRight: '0.5rem' }} />
                                    Favorite Driver (Optional)
                                </label>
                                <select
                                    value={bookingData.favoriteDriverId}
                                    onChange={(e) => setBookingData({ ...bookingData, favoriteDriverId: e.target.value })}
                                >
                                    <option value="">No preference</option>
                                    {availableDrivers.map(driver => (
                                        <option key={driver.id} value={driver.id}>{driver.name}</option>
                                    ))}
                                </select>
                                <p className="text-sm text-muted" style={{ marginTop: '0.5rem' }}>
                                    Select a preferred driver if you've had a great experience with them before.
                                </p>
                            </div>

                            <div style={{ background: 'rgba(56, 189, 248, 0.1)', padding: '1.5rem', borderRadius: 'var(--radius)', marginBottom: '1rem' }}>
                                <h3 style={{ fontSize: '1.1rem', marginBottom: '0.75rem' }}>Pricing Details</h3>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                    <p className="text-sm">
                                        <strong style={{ color: 'var(--accent-color)' }}>Monthly Subscription:</strong> ₹199/month
                                    </p>
                                    <p className="text-sm">
                                        <strong style={{ color: 'var(--accent-color)' }}>Per Ride Charge:</strong> ₹37 per 2km (fixed daily rate)
                                    </p>
                                    {bookingData.allowPooling && (
                                        <p className="text-sm" style={{ color: '#22c55e' }}>
                                            💰 <strong>Pooling Discount:</strong> Save up to 30% on per-ride charges!
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div style={{ background: 'rgba(251, 191, 36, 0.1)', padding: '1rem', borderRadius: 'var(--radius)', marginBottom: '1rem', border: '1px solid rgba(251, 191, 36, 0.3)' }}>
                                <p className="text-sm" style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                                    <AlertCircle size={16} style={{ marginTop: '0.2rem', flexShrink: 0 }} color="#fbbf24" />
                                    <span><strong>Cancellation Policy:</strong> You can cancel or modify your ride only up to 1 hour before the driver is assigned to you.</span>
                                </p>
                            </div>

                            <div style={{ background: 'rgba(129, 140, 248, 0.1)', padding: '1rem', borderRadius: 'var(--radius)', marginBottom: '1.5rem', border: '1px solid rgba(129, 140, 248, 0.3)' }}>
                                <p className="text-sm" style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                                    <CheckCircle size={16} style={{ marginTop: '0.2rem', flexShrink: 0 }} color="#818cf8" />
                                    <span>This schedule will be active for the <strong>rest of the month</strong> at your selected times.</span>
                                </p>
                            </div>

                            {error && <div style={{ color: 'var(--danger-color)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <AlertCircle size={16} />
                                {error}
                            </div>}

                            <div style={{ display: 'flex', gap: '1rem' }}>
                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    style={{ flex: 1 }}
                                    onClick={() => setStep('personal')}
                                >
                                    Back
                                </button>
                                <button type="submit" className="btn btn-primary" style={{ flex: 2 }} disabled={loading}>
                                    {loading ? 'Subscribing...' : 'Subscribe to Commute Pass'}
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Step 3: Success */}
                {step === 'subscribed' && (
                    <div className="card animate-fade-in">
                        <div style={{ textAlign: 'center', padding: '2rem 0' }}>
                            <div className="mb-4">
                                <CheckCircle size={64} color="#22c55e" />
                            </div>
                            <h2>Subscription Successful! 🎉</h2>
                            <p className="text-muted" style={{ marginTop: '1rem' }}>
                                Welcome to UrbanGO Commute Pass, <strong>{personalData.name}</strong>!
                            </p>

                            <div style={{ background: 'rgba(34, 197, 94, 0.1)', padding: '1.5rem', borderRadius: 'var(--radius)', marginTop: '2rem', textAlign: 'left' }}>
                                <h3 style={{ marginBottom: '1rem' }}>Your Daily Schedule</h3>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                    <div style={{ padding: '0.75rem', background: 'rgba(255, 255, 255, 0.05)', borderRadius: '0.5rem' }}>
                                        <p className="text-sm text-muted">Morning Commute</p>
                                        <p><strong>{bookingData.pickup_loc}</strong> → <strong>{bookingData.drop_loc}</strong></p>
                                        <p className="text-sm" style={{ color: 'var(--accent-color)' }}>
                                            {formatTime12Hour(bookingData.pickup_time, bookingData.pickup_period)}
                                        </p>
                                    </div>
                                    <div style={{ padding: '0.75rem', background: 'rgba(255, 255, 255, 0.05)', borderRadius: '0.5rem' }}>
                                        <p className="text-sm text-muted">Evening Return</p>
                                        <p><strong>{bookingData.drop_loc}</strong> → <strong>{bookingData.pickup_loc}</strong></p>
                                        <p className="text-sm" style={{ color: 'var(--accent-color)' }}>
                                            {formatTime12Hour(bookingData.return_time, bookingData.return_period)}
                                        </p>
                                    </div>
                                </div>
                                <p className="text-sm text-muted" style={{ marginTop: '1rem' }}>
                                    📅 Active for the rest of the month
                                </p>
                            </div>

                            <div style={{ background: 'rgba(56, 189, 248, 0.1)', padding: '1.5rem', borderRadius: 'var(--radius)', marginTop: '1.5rem', textAlign: 'left' }}>
                                <h3 style={{ marginBottom: '0.75rem', fontSize: '1rem' }}>Subscription Details</h3>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                    <p className="text-sm">💳 Monthly Fee: <strong>₹199</strong></p>
                                    <p className="text-sm">🚗 Per Ride: <strong>₹37 per 2km</strong></p>
                                    <p className="text-sm">📞 Contact: <strong>{personalData.phone}</strong></p>
                                    {bookingData.allowPooling && (
                                        <p className="text-sm" style={{ color: '#22c55e' }}>
                                            <Users size={14} style={{ display: 'inline', marginRight: '0.25rem' }} />
                                            Ride Pooling: <strong>Enabled</strong>
                                        </p>
                                    )}
                                    {bookingData.favoriteDriverId && (
                                        <p className="text-sm" style={{ color: '#fbbf24' }}>
                                            <Star size={14} style={{ display: 'inline', marginRight: '0.25rem' }} />
                                            Favorite Driver: <strong>{availableDrivers.find(d => d.id == bookingData.favoriteDriverId)?.name}</strong>
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div style={{ marginTop: '2rem', padding: '1rem', background: 'rgba(251, 191, 36, 0.1)', borderRadius: 'var(--radius)' }}>
                                <p className="text-sm text-muted" style={{ marginBottom: '1rem' }}>
                                    <strong>For Testing:</strong> Click below to simulate the system generating your daily rides
                                </p>
                                <button
                                    className="btn btn-secondary"
                                    style={{ width: '100%' }}
                                    onClick={handleSimulateDailyRides}
                                    disabled={loading}
                                >
                                    Simulate Daily Ride Generation
                                </button>
                                {simulateMsg && (
                                    <p style={{ marginTop: '1rem', color: 'var(--accent-color)' }}>{simulateMsg}</p>
                                )}
                            </div>

                            <button
                                className="btn btn-secondary"
                                style={{ marginTop: '2rem' }}
                                onClick={() => {
                                    setStep('personal');
                                    setPersonalData({ name: '', phone: '', allowCommunication: false });
                                    setBookingData({ pickup_loc: '', drop_loc: '', pickup_time: '', pickup_period: 'AM', return_time: '', return_period: 'PM', allowPooling: false, favoriteDriverId: '' });
                                }}
                            >
                                Start New Subscription
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CommutePassPage;
