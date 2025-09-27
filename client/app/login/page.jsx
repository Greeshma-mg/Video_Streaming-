'use client';

import { useState } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import styles from './LoginPage.module.css'; 

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const router = useRouter();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const loginRes = await axios.post('http://localhost:4000/api/auth/login', { email, password });
      const token = loginRes.data.token;
      localStorage.setItem('JWT', token);

      const videoId = 'VIDEO1';
      const tokenRes = await axios.get(`http://localhost:4000/api/sign/${videoId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      localStorage.setItem(`${videoId}_TOKEN`, tokenRes.data.token);
      router.push(`/player/${videoId}`);
    } catch (err) {
      console.error('Login failed:', err.response?.data || err.message);
      alert(err.response?.data?.error || 'Login failed');
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <h2 className={styles.title}>Login</h2>
        <form onSubmit={handleLogin} className={styles.form}>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className={styles.input}
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className={styles.input}
          />
          <button type="submit" className={styles.button}>Login</button>
        </form>
        <p className={styles.registerText}>
          Don't have an account?{' '}
          <Link href="/register" className={styles.registerLink}>
            Register here
          </Link>
        </p>
      </div>
    </div>
  );
}
