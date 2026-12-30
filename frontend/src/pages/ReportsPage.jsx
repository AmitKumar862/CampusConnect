import React from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, PieChart, Pie, Cell } from 'recharts';
import { useResource } from '../hooks/useResource';
import { PageHeading, ErrorBanner, Skeleton, Empty } from '../components/UI';
import { statuses, categories } from '../utils/constants';
const colors = ['#e5a536','#4894cb','#42a879','#b77b91'];
export default function ReportsPage() {
  const { data, loading, error } = useResource('/admin/dashboard');
  const toSeries = (names, values) => names.map(name => ({ name, count: values?.find(v => v._id === name)?.count || 0 }));
  const byStatus = toSeries(statuses, data?.statuses);
  const byCategory = toSeries(categories, data?.categories);
  return <>
    <PageHeading eyebrow="CAMPUS ANALYTICS" title="Reports" description="Explore complaint distribution and resolution activity across campus."/>
    <ErrorBanner message={error}/>
    {loading ? <Skeleton/> : data && !data.total ? <section className="panel"><Empty title="No report data yet" text="Analytics appear after students submit complaints."/></section> : data && <>
      <div className="report-grid"><section className="panel chart-panel"><div className="eyebrow">DISTRIBUTION</div><h2>Complaints by status</h2>
        <div className="donut-wrap"><ResponsiveContainer width="100%" height={240}><PieChart><Pie data={byStatus} dataKey="count" nameKey="name" innerRadius={66} outerRadius={95} paddingAngle={2}>
          {byStatus.map((x,i) => <Cell key={x.name} fill={colors[i]}/>)}</Pie><Tooltip/></PieChart></ResponsiveContainer></div>
        <div className="chart-legend">{byStatus.map((x,i) => <div key={x.name}><span style={{ background: colors[i] }}/><span>{x.name}</span><strong>{x.count}</strong></div>)}</div>
      </section><section className="panel chart-panel"><div className="eyebrow">REQUEST VOLUME</div><h2>Complaints by category</h2>
        <ResponsiveContainer width="100%" height={320}><BarChart data={byCategory} layout="vertical" margin={{ left: 6, right: 20, top: 18, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#dce5e1"/><XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }}/><YAxis type="category" dataKey="name" width={108} tick={{ fontSize: 11 }} interval={0}/>
          <Tooltip/><Bar dataKey="count" name="Complaints" fill="#367c70" radius={[0,5,5,0]}/></BarChart></ResponsiveContainer>
      </section></div>
      <section className="panel chart-panel report-summary"><div className="eyebrow">SUMMARY</div><h2>Campus totals</h2><p>{data.total} complaints · {data.students} registered students</p></section>
    </>}
  </>;
}