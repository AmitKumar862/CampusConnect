import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, FileText } from 'lucide-react';
import { Badge, Empty } from './UI';
import { formatDate } from '../utils/constants';
export default function ComplaintTable({ items, admin = false }) {
  if (!items.length) return <Empty title="No complaints found" text="Complaints matching this view will appear here."/>;
  return <div className="table-scroll overflow-x-auto"><table className="data-table"><thead><tr>
    <th>Complaint</th><th>Category</th><th>Status</th>{admin && <th>Priority</th>}<th>Submitted</th><th><span className="sr-only">Details</span></th>
  </tr></thead><tbody>{items.map(item => <tr key={item._id}>
    <td><Link className="complaint-cell" to={'/complaints/'+item._id}><span className="file-icon"><FileText size={18}/></span><span><strong>{item.title}</strong><small>{item.complaintId}</small></span></Link></td>
    <td className="muted-cell">{item.category}</td><td><Badge value={item.status}/></td>
    {admin && <td><Badge value={item.priority} kind="priority"/></td>}
    <td className="muted-cell date-cell">{formatDate(item.createdAt)}</td>
    <td><Link className="row-arrow" to={'/complaints/'+item._id} aria-label={'View '+item.title}><ChevronRight size={18}/></Link></td>
  </tr>)}</tbody></table></div>;
}