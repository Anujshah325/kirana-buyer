import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Input from '../../components/Input';
import Button from '../../components/Button';
import { requestOtp } from '../../api/auth';
import { getErrorMessage } from '../../api/errors';
import styles from './AuthScreens.module.css';

export default function PhoneEntryScreen() {
  const navigate = useNavigate();
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleContinue = async () => {
    setError('');
    const trimmed = phone.replace(/[\s-]/g, '');
    if (!/^\+?\d{10,15}$/.test(trimmed)) {
      setError('Enter a valid phone number');
      return;
    }
    const phoneNumber = trimmed.startsWith('+') ? trimmed : `+91${trimmed.replace(/^0/, '')}`;
    setLoading(true);
    try {
      const res = await requestOtp(phoneNumber, 'buyer');
      navigate('/verify-otp', { state: { phoneNumber, sentTo: res?.destination } });
    } catch (err) {
      setError(getErrorMessage(err, 'Could not send OTP. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.form}>
        <p className={styles.brand}>Smart Local Commerce</p>
        <h1 className={styles.title}>Buyer Login</h1>
        <p className={styles.subtitle}>Enter your phone number to get started.</p>

        <Input
          label="Phone number"
          value={phone}
          onChange={setPhone}
          placeholder="98765 43210"
          inputMode="tel"
          maxLength={13}
        />
        {error ? <p className={styles.error}>{error}</p> : null}
        <Button title="Send OTP" onClick={handleContinue} loading={loading} />
      </div>
    </div>
  );
}
