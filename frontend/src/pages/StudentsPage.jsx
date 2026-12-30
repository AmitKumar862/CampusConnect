import React, { useState } from 'react';
import { Search, GraduationCap } from 'lucide-react';
import { useResource } from '../hooks/useResource';
import { PageHeading, Skeleton, ErrorBanner, Empty } from '../components/UI';
import { formatDate } from '../utils/constants';
export default function StudentsPage() {
  const { data, loading, error } = useResource('/admin/users');
  const [search, setSearch] = useState('');
  const items = (data?.students || []).filter(s => [s.name,s.email,s.department,s.enrollmentNumber].some(v => v?.toLowerCase().includes(search.toLowerCase())));
  return <><PageHeading eyebrow="CAMPUS DIRECTORY" title="Students" description="Browse registered student accounts."/>
    <section className="panel list-panel"><div className="filter-bar"><div className="search-field"><Search size={18}/><input aria-label="Search students" placeholder="Search students or departments" value={search} onChange={e => setSearch(e.target.value)}/></div></div>
      <ErrorBanner message={error}/>{loading ? <Skeleton/> : !items.length ? <Empty title="No students found" text="Try a different search."/> :
        <div className="table-scroll overflow-x-auto"><table className="data-table"><thead><tr><th>Student</th><th>Department</th><th>Enrollment</th><th>Joined</th></tr></thead>
          <tbody>{items.map(s => <tr key={s._id}><td><div className="complaint-cell"><span className="file-icon"><GraduationCap size={18}/></span><span><strong>{s.name}</strong><small>{s.email}</small></span></div></td>
            <td>{s.department}</td><td>{s.enrollmentNumber || '—'}</td><td>{formatDate(s.createdAt)}</td></tr>)}</tbody></table></div>}
    </section></>;
}