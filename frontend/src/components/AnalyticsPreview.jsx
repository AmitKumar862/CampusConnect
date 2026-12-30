import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { statuses } from '../utils/constants';
export default function AnalyticsPreview({ data }) {
  const values = statuses.map(name => ({ name, count: data.statuses?.find(x => x._id === name)?.count || 0 }));
  return <section className="panel chart-panel analytics-preview">
    <div className="panel-heading"><div><div className="eyebrow">CAMPUS ANALYTICS</div><h2>Resolution overview</h2></div>
      <Link className="text-link" to="/reports">View reports <ArrowRight size={16}/></Link></div>
    <ResponsiveContainer width="100%" height={210}><BarChart data={values} margin={{ left: 0, right: 16, top: 8, bottom: 8 }}>
      <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#dce5e1"/>
      <XAxis dataKey="name" tick={{ fontSize: 12 }}/><YAxis allowDecimals={false} tick={{ fontSize: 12 }}/>
      <Tooltip/><Bar dataKey="count" name="Complaints" fill="#367c70" radius={[6,6,0,0]} maxBarSize={65}/>
    </BarChart></ResponsiveContainer>
  </section>;
}