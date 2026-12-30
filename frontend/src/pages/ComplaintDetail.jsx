import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Pencil, Trash2, History, Image, Save, UserRound } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useResource } from '../hooks/useResource';
import { api, errorMessage } from '../services/api';
import { Badge, ErrorBanner, Skeleton } from '../components/UI';
import { formatDate, statuses, priorities } from '../utils/constants';
function Attachment({ id }) {
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true, objectUrl;
    const controller = new AbortController();
    api.get('/complaints/'+id+'/image', { responseType: 'blob', signal: controller.signal }).then(({ data }) => {
      if (active) { objectUrl = URL.createObjectURL(data); setUrl(objectUrl); }
    }).catch(() => { if (active) setError('Unable to load the attachment.'); });
    return () => { active = false; controller.abort(); if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [id]);
  return <div className="attachment"><div className="field-label"><Image size={17}/> Supporting image</div>
    <ErrorBanner message={error}/>{url && <a href={url} target="_blank" rel="noreferrer"><img src={url} alt="Complaint attachment"/></a>}</div>;
}
function AdminControls({ item, onSaved }) {
  const [status, setStatus] = useState(item.status);
  const [priority, setPriority] = useState(item.priority);
  const [remarks, setRemarks] = useState(item.adminRemarks || '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function save(e) {
    e.preventDefault(); setBusy(true); setError('');
    try {
      if (status !== item.status) await api.patch('/admin/complaints/'+item._id+'/status', { status });
      if (priority !== item.priority) await api.patch('/admin/complaints/'+item._id+'/priority', { priority });
      if (remarks.trim() && remarks.trim() !== item.adminRemarks) await api.patch('/admin/complaints/'+item._id+'/remarks', { remarks });
      toast.success('Complaint updated.'); onSaved();
    } catch (err) { setError(errorMessage(err)); onSaved(); } finally { setBusy(false); }
  }
  return <section className="panel detail-panel"><div className="eyebrow">ADMINISTRATION</div><h2>Manage complaint</h2>
    <form className="form-stack admin-form" onSubmit={save}>
      <ErrorBanner message={error}/>
      <label>Status<select aria-label="Status" value={status} onChange={e => setStatus(e.target.value)}>{statuses.map(x => <option key={x}>{x}</option>)}</select></label>
      <label>Priority<select aria-label="Priority" value={priority} onChange={e => setPriority(e.target.value)}>{priorities.map(x => <option key={x}>{x}</option>)}</select></label>
      <label>Administrator remarks<textarea rows={4} maxLength={2000} value={remarks} onChange={e => setRemarks(e.target.value)} placeholder="Add an update or resolution message"/></label>
      <button className="button primary" disabled={busy}><Save size={17}/> {busy ? 'Saving…' : 'Save updates'}</button>
    </form>
  </section>;
}
export default function ComplaintDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const resource = useResource('/complaints/'+id);
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const item = resource.data?.complaint;
  async function remove() {
    setBusy(true);
    try { await api.delete('/complaints/'+id); toast.success('Complaint deleted.'); navigate('/complaints'); }
    catch (err) { toast.error(errorMessage(err)); } finally { setBusy(false); setConfirm(false); }
  }
  if (resource.loading && !item) return <Skeleton/>;
  if (resource.error) return <ErrorBanner message={resource.error}/>;
  if (!item) return null;
  const canEdit = user.role === 'student' && item.status === 'Pending';
  return <>
    <Link to="/complaints" className="back-link"><ArrowLeft size={16}/> Back to complaints</Link>
    <div className="page-heading"><div><div className="eyebrow">{item.complaintId}</div><h1>{item.title}</h1><p>Submitted {formatDate(item.createdAt)}</p></div>
      {canEdit && <div className="inline-actions"><Link className="button secondary" to={'/complaints/'+id+'/edit'}><Pencil size={16}/> Edit</Link>
        <button className="button danger" onClick={() => setConfirm(true)}><Trash2 size={16}/> Delete</button></div>}</div>
    <div className="detail-grid"><div className="detail-column">
      <section className="panel detail-panel"><div className="detail-badges"><Badge value={item.status}/><Badge value={item.priority} kind="priority"/></div>
        <h2>Complaint details</h2><div className="detail-meta"><span>Category <strong>{item.category}</strong></span>
          {user.role === 'admin' && <span><UserRound size={15}/> Student <strong>{item.studentId?.name || 'Unknown'}</strong></span>}</div>
        <p className="description-text">{item.description}</p>
        {item.image && <Attachment id={id}/>}
        {item.adminRemarks && <div className="remark-box"><strong>Administrator response</strong><p>{item.adminRemarks}</p></div>}
      </section>
      <section className="panel detail-panel"><div className="eyebrow"><History size={15}/> ACTIVITY</div><h2>Complaint history</h2>
        <div className="timeline">{[...(item.history || [])].reverse().map((event, i) => <div className="timeline-event" key={i}>
          <span className="timeline-dot"/><div><strong>{event.type === 'status' ? 'Status changed to '+event.message : event.type === 'priority' ? 'Priority changed to '+event.message : event.type === 'remark' ? 'Administrator remark' : event.message}</strong>
          {event.type === 'remark' && <p>{event.message}</p>}<small>{formatDate(event.at)}</small></div></div>)}</div>
      </section>
    </div>{user.role === 'admin' && <AdminControls key={JSON.stringify([item.status,item.priority,item.adminRemarks])} item={item} onSaved={resource.refresh}/>}</div>
    {confirm && <div className="modal-backdrop"><div className="confirm-modal" role="dialog" aria-modal="true" aria-labelledby="delete-title">
      <h2 id="delete-title">Delete complaint?</h2><p>This permanently removes the complaint and its attachment.</p>
      <div className="form-actions"><button className="button secondary" onClick={() => setConfirm(false)}>Cancel</button>
        <button className="button danger" onClick={remove} disabled={busy}>{busy ? 'Deleting…' : 'Delete complaint'}</button></div>
    </div></div>}
  </>;
}