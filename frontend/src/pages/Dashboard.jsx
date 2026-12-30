import React, { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, Clock3, Wrench, CircleCheck, ArrowRight, Plus, ArrowUpRight, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useResource } from '../hooks/useResource';
import { CampusArt } from '../components/CampusArt';
import { Skeleton, ErrorBanner } from '../components/UI';
import ComplaintTable from '../components/ComplaintTable';
const AnalyticsPreview = lazy(() => import('../components/AnalyticsPreview'));
function Metric({ label, value, icon: Icon, tone, caption, status }) {
  return <Link className="metric-card" to={'/complaints'+(status ? '?status='+encodeURIComponent(status) : '')}>
    <div className="metric-top"><span className={'metric-icon '+tone}><Icon size={21} strokeWidth={1.9}/></span><ArrowUpRight size={16} className="metric-arrow"/></div>
    <div className="metric-value">{value}</div><div className="metric-label">{label}</div><div className="metric-caption">{caption}</div></Link>;
}
export default function Dashboard() {
  const { user } = useAuth();
  const admin = user.role === 'admin';
  const data = useResource(admin ? '/admin/dashboard' : '/complaints/my');
  const recent = useResource(admin ? '/admin/complaints' : '/complaints/my');
  const items = recent.data?.complaints || [];
  const counts = admin ? Object.fromEntries((data.data?.statuses || []).map(x => [x._id, x.count])) :
    (data.data?.complaints || []).reduce((a, x) => { a[x.status] = (a[x.status] || 0) + 1; return a; }, {});
  const total = admin ? data.data?.total || 0 : data.data?.complaints?.length || 0;
  return <>
    <section className="welcome-hero"><div className="hero-copy"><div className="hero-kicker"><span/> {admin ? 'ADMINISTRATOR WORKSPACE' : 'STUDENT WORKSPACE'}</div>
      <h1>{admin ? 'Campus overview' : 'Welcome back, '+user.name.split(' ')[0]+'.'}</h1>
      <p>{admin ? 'Manage campus requests and keep resolution work moving.' : 'Track your reports and help keep campus running smoothly.'}</p>
      <Link className="button lime" to={admin ? '/complaints' : '/complaints/new'}>{admin ? <ShieldCheck size={18}/> : <Plus size={19}/>} {admin ? 'Review complaints' : 'New complaint'} <ArrowRight size={17}/></Link>
    </div><CampusArt className="hero-art"/></section>
    <div className="section-heading"><div><div className="eyebrow">WORKSPACE SUMMARY</div><h2>At a glance</h2></div></div>
    <ErrorBanner message={data.error}/>
    {data.loading ? <Skeleton/> : !data.error && <div className="metrics-grid">
      <Metric label="Total complaints" value={total} icon={ClipboardList} tone="mint" caption={admin ? 'Across campus' : 'All your submissions'}/>
      <Metric label="Pending" value={counts.Pending || 0} icon={Clock3} tone="amber" caption="Awaiting review" status="Pending"/>
      <Metric label="In progress" value={counts['In Progress'] || 0} icon={Wrench} tone="blue" caption="Currently being handled" status="In Progress"/>
      <Metric label="Resolved" value={counts.Resolved || 0} icon={CircleCheck} tone="green" caption="Successfully completed" status="Resolved"/>
    </div>}
    <section className="panel recent-panel"><div className="panel-heading"><div><div className="eyebrow">COMPLAINT ACTIVITY</div><h2>Recent complaints</h2></div>
      <Link className="text-link" to="/complaints">View all <ArrowRight size={16}/></Link></div>
      <ErrorBanner message={recent.error}/>
      {recent.loading ? <Skeleton/> : !recent.error && <ComplaintTable items={items.slice(0,5)} admin={admin}/>}
    </section>
    {admin && data.data && !data.error && <Suspense fallback={<Skeleton/>}><AnalyticsPreview data={data.data}/></Suspense>}
  </>;
}