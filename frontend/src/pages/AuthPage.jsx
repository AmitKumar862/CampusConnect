import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, ShieldCheck, GraduationCap, Mail, LockKeyhole } from 'lucide-react';
import toast from 'react-hot-toast';
import { BrandMark, CampusArt } from '../components/CampusArt';
import { useAuth } from '../context/AuthContext';
import { ErrorBanner } from '../components/UI';
import { errorMessage } from '../services/api';
export default function AuthPage({ register = false }) {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState('student');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ name: '', email: '', password: '', department: '', enrollmentNumber: '' });
  const change = e => setForm({ ...form, [e.target.name]: e.target.value });
  async function submit(e) {
    e.preventDefault(); setError(''); setBusy(true);
    try {
      const user = await signIn(register ? form : { email: form.email, password: form.password }, register, register ? 'student' : role);
      toast.success(register ? 'Your account is ready.' : 'Welcome back, '+user.name.split(' ')[0]+'.');
      navigate('/', { replace: true });
    } catch (err) { setError(err.roleMismatch ? 'This account belongs to a different workspace. Select the correct role.' : errorMessage(err)); }
    finally { setBusy(false); }
  }
  return <div className="auth-shell">
    <section className="auth-story">
      <div className="brand auth-brand"><BrandMark size={42}/><div><strong>CampusConnect</strong><small>Campus services</small></div></div>
      <div className="story-content"><div className="story-kicker"><span/> CAMPUS OPERATIONS</div>
        <h1>A better campus starts with a conversation.</h1>
        <p>Report issues, follow progress, and keep campus services connected in one workspace.</p>
        <CampusArt className="auth-art"/>
      </div>
      <div className="story-footer"><ShieldCheck size={18}/> A dedicated workspace for your campus</div>
    </section>
    <section className="auth-panel"><div className="auth-form-wrap">
      <div className="auth-icon"><GraduationCap size={24}/></div>
      <div className="eyebrow">CAMPUS WORKSPACE</div>
      <h2>{register ? 'Create your account' : 'Welcome back'}</h2>
      <p className="auth-intro">{register ? 'Register as a student to report and track campus issues.' : 'Sign in to access your CampusConnect workspace.'}</p>
      {!register && <div className="role-switch" aria-label="Workspace role">{['student','admin'].map(r =>
        <button key={r} type="button" className={role === r ? 'selected' : ''} onClick={() => { setRole(r); setError(''); }}>{r === 'student' ? 'Student' : 'Administrator'}</button>)}</div>}
      <ErrorBanner message={error}/>
      <form onSubmit={submit} className="form-stack">
        {register && <label>Full name<input name="name" required minLength={2} maxLength={80} value={form.name} onChange={change} placeholder="Your full name" autoComplete="name"/></label>}
        <label>Email address<div className="input-icon"><Mail size={18}/><input type="email" name="email" required value={form.email} onChange={change} placeholder="you@college.edu" autoComplete="email"/></div></label>
        <label>Password<div className="input-icon"><LockKeyhole size={18}/><input type={show ? 'text' : 'password'} name="password" required minLength={register ? 8 : undefined} value={form.password} onChange={change} placeholder={register ? 'At least 8 characters' : 'Enter your password'} autoComplete={register ? 'new-password' : 'current-password'}/><button type="button" className="input-action" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}>{show ? <EyeOff size={18}/> : <Eye size={18}/>}</button></div></label>
        {register && <><label>Department<input name="department" required maxLength={100} value={form.department} onChange={change} placeholder="e.g. Computer Science"/></label>
          <label>Enrollment number<input name="enrollmentNumber" required maxLength={40} value={form.enrollmentNumber} onChange={change} placeholder="Your enrollment number"/></label></>}
        <button className="button primary auth-submit" disabled={busy}>{busy ? 'Please wait…' : register ? 'Create account' : 'Sign in'} <ArrowRight size={18}/></button>
      </form>
      <p className="auth-link">{register ? 'Already registered?' : 'New to CampusConnect?'} <Link to={register ? '/login' : '/register'}>{register ? 'Sign in' : 'Create student account'}</Link></p>
    </div></section>
  </div>;
}