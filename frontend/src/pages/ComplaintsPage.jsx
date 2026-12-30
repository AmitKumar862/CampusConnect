import React, { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Plus, SlidersHorizontal, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useResource } from '../hooks/useResource';
import { categories, statuses, priorities } from '../utils/constants';
import { PageHeading, ErrorBanner, Skeleton } from '../components/UI';
import ComplaintTable from '../components/ComplaintTable';
export default function ComplaintsPage() {
  const { user } = useAuth();
  const admin = user.role === 'admin';
  const [params, setParams] = useSearchParams();
  const valid = (key, options) => options.includes(params.get(key)) ? params.get(key) : '';
  const filters = {
    search: params.get('search') || '',
    category: valid('category', categories),
    status: valid('status', statuses),
    priority: admin ? valid('priority', priorities) : '',
    date: admin && /^\d{4}-\d{2}-\d{2}$/.test(params.get('date') || '') ? params.get('date') : '',
  };
  const query = new URLSearchParams();
  if (admin) for (const key of ['category','status','priority','date']) if (filters[key]) query.set(key, filters[key]);
  const resource = useResource(admin ? '/admin/complaints?'+query.toString() : '/complaints/my');
  const change = e => {
    const next = new URLSearchParams(params);
    if (e.target.value) next.set(e.target.name, e.target.value); else next.delete(e.target.name);
    setParams(next, { replace: true });
  };
  const items = useMemo(() => (resource.data?.complaints || []).filter(x => {
    const q = filters.search.toLowerCase().trim();
    return (!q || [x.title,x.complaintId,x.description,x.studentId?.name].some(v => v?.toLowerCase().includes(q))) &&
      (admin || ((!filters.category || x.category === filters.category) && (!filters.status || x.status === filters.status)));
  }), [resource.data, filters.search, filters.category, filters.status, admin]);
  const reset = () => setParams({}, { replace: true });
  return <>
    <PageHeading eyebrow={admin ? 'COMPLAINT MANAGEMENT' : 'STUDENT WORKSPACE'} title={admin ? 'All complaints' : 'My complaints'}
      description={admin ? 'Review and manage requests submitted across campus.' : 'Follow your submissions and review their progress.'}
      action={!admin && <Link className="button primary" to="/complaints/new"><Plus size={18}/> New complaint</Link>}/>
    <section className="panel list-panel">
      <div className="filter-bar"><div className="search-field"><Search size={18}/><input aria-label="Search complaints" name="search" placeholder="Search title or complaint ID" value={filters.search} onChange={change}/></div>
        <div className="filter-controls"><SlidersHorizontal size={17} className="filter-icon"/>
          {[['category','Categories',categories],['status','All statuses',statuses],...(admin ? [['priority','All priorities',priorities]] : [])].map(([key,label,values]) =>
            <select key={key} name={key} aria-label={label} value={filters[key]} onChange={change}><option value="">{label}</option>{values.map(v => <option key={v}>{v}</option>)}</select>)}
          {admin && <input className="date-filter" type="date" name="date" aria-label="Submission date" value={filters.date} onChange={change}/>}
          {Object.values(filters).some(Boolean) && <button className="icon-button" onClick={reset} aria-label="Clear filters" title="Clear filters"><X size={17}/></button>}
        </div>
      </div>
      <div className="list-count">{resource.loading ? 'Loading complaints…' : items.length+' complaint'+(items.length === 1 ? '' : 's')}</div>
      <ErrorBanner message={resource.error}/>
      {resource.loading ? <Skeleton/> : !resource.error && <ComplaintTable items={items} admin={admin}/>}
    </section>
  </>;
}