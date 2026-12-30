import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, ClipboardList, PlusSquare, Users, ChartNoAxesCombined, LogOut, Menu, X, ChevronRight, GraduationCap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { BrandMark } from '../components/CampusArt';
import { shortDate } from '../utils/constants';
export default function Layout() {
  const { user, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const admin = user.role === 'admin';
  const links = [
    { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/complaints', label: admin ? 'All complaints' : 'My complaints', icon: ClipboardList },
    ...(admin ? [{ to: '/students', label: 'Students', icon: Users }, { to: '/reports', label: 'Reports', icon: ChartNoAxesCombined }]
      : [{ to: '/complaints/new', label: 'New complaint', icon: PlusSquare }]),
  ];
  let title = location.pathname === '/' ? 'Overview' : location.pathname === '/students' ? 'Students' : location.pathname === '/reports' ? 'Reports' :
    location.pathname.endsWith('/new') ? 'New complaint' : location.pathname.endsWith('/edit') ? 'Edit complaint' :
      location.pathname.split('/').length > 2 ? 'Complaint details' : admin ? 'All complaints' : 'My complaints';
  async function logout() { const revoked = await signOut(); navigate('/login', { replace: true }); if (!revoked) toast.error('Signed out locally. The server session could not be revoked.'); }
  return <div className="app-shell min-h-screen">
    {open && <button className="sidebar-overlay" aria-label="Close navigation" onClick={() => setOpen(false)}/>}
    <aside className={'sidebar '+(open ? 'is-open' : '')}>
      <div className="brand"><BrandMark/><div><strong>CampusConnect</strong><small>Campus services</small></div><button className="close-menu" onClick={() => setOpen(false)} aria-label="Close navigation"><X size={20}/></button></div>
      <div className="side-label">WORKSPACE</div>
      <nav className="side-nav">{links.map(({to,label,icon: Icon,end}) =>
        <NavLink key={to} to={to} end={end || to === '/complaints'} onClick={() => setOpen(false)} className={({isActive}) => (isActive || (to === '/complaints' && location.pathname.startsWith('/complaints/') && !location.pathname.endsWith('/new'))) ? 'active' : ''}><Icon size={20} strokeWidth={1.8}/><span>{label}</span></NavLink>)}</nav>
      <div className="sidebar-bottom">
        <div className="side-profile"><div className="avatar">{user.name.charAt(0).toUpperCase()}</div><div className="profile-text"><strong>{user.name}</strong><small>{admin ? 'Administrator' : 'Student account'}</small></div></div>
        <button className="logout" onClick={logout}><LogOut size={18}/> Sign out</button>
      </div>
    </aside>
    <div className="workspace">
      <header className="topbar"><div className="breadcrumb"><button className="menu-button" onClick={() => setOpen(true)} aria-label="Open navigation"><Menu size={21}/></button><span>Workspace</span><ChevronRight size={16}/><strong>{title}</strong></div>
        <div className="top-meta"><span className="top-date">{shortDate(new Date())}</span><span className="role-pill"><GraduationCap size={16}/>{admin ? 'Admin' : 'Student'}</span></div>
      </header>
      <main className="main-content"><Outlet/></main>
    </div>
  </div>;
}