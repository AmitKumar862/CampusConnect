import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ImagePlus, X, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import { api, errorMessage } from '../services/api';
import { useResource } from '../hooks/useResource';
import { categories } from '../utils/constants';
import { PageHeading, ErrorBanner, Skeleton } from '../components/UI';
export default function ComplaintForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const resource = useResource(id ? '/complaints/'+id : '/health');
  const [form, setForm] = useState({ title: '', description: '', category: '' });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [removeImage, setRemoveImage] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [initialized, setInitialized] = useState(false);
  useEffect(() => {
    if (id && resource.data?.complaint && !initialized) {
      const { title, description, category } = resource.data.complaint;
      setForm({ title, description, category }); setInitialized(true);
    }
  }, [id, resource.data, initialized]);
  useEffect(() => {
    if (!file) { setPreview(''); return; }
    const url = URL.createObjectURL(file); setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  function selectFile(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!['image/jpeg','image/png','image/webp'].includes(f.type) || f.size > 5*1024*1024) {
      setError('Choose a PNG, JPEG or WebP image up to 5 MB.'); e.target.value = ''; return;
    }
    setError(''); setFile(f); setRemoveImage(false);
  }
  async function submit(e) {
    e.preventDefault(); setError(''); setBusy(true);
    const body = new FormData();
    for (const [key, value] of Object.entries(form)) body.append(key, value);
    if (file) body.append('image', file);
    if (removeImage) body.append('removeImage', 'true');
    try {
      const { data } = id ? await api.put('/complaints/'+id, body) : await api.post('/complaints', body);
      toast.success(id ? 'Complaint updated.' : 'Complaint submitted.');
      navigate('/complaints/'+data.complaint._id);
    } catch (err) { setError(errorMessage(err)); } finally { setBusy(false); }
  }
  if (id && resource.loading) return <Skeleton/>;
  if (id && resource.error) return <ErrorBanner message={resource.error}/>;
  if (id && resource.data?.complaint?.status !== 'Pending') return <ErrorBanner message="Only pending complaints can be edited."/>;
  return <>
    <Link className="back-link" to={id ? '/complaints/'+id : '/complaints'}><ArrowLeft size={16}/> Back to complaints</Link>
    <PageHeading eyebrow="STUDENT WORKSPACE" title={id ? 'Edit complaint' : 'New complaint'} description="Provide the details needed to help the campus team resolve your issue."/>
    <section className="panel form-panel"><form className="form-stack" onSubmit={submit}>
      <ErrorBanner message={error}/>
      <label>Complaint title<input required minLength={5} maxLength={120} value={form.title} placeholder="e.g. Projector not working in Block A" onChange={e => setForm({ ...form, title: e.target.value })}/></label>
      <label>Category<select aria-label="Category" required value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}><option value="">Select a category</option>{categories.map(c => <option key={c}>{c}</option>)}</select></label>
      <label>Description<textarea required minLength={10} maxLength={3000} rows={5} value={form.description} placeholder="Describe the issue, including its location and any useful details." onChange={e => setForm({ ...form, description: e.target.value })}/></label>
      <div><div className="field-label">Supporting image <span className="optional">Optional</span></div>
        <label className="upload-zone"><ImagePlus size={23}/><strong>Choose an image</strong><span>PNG, JPEG or WebP · up to 5 MB</span><input type="file" accept="image/png,image/jpeg,image/webp" onChange={selectFile}/></label>
        {file && <div className="file-preview">{preview && <img src={preview} alt="Selected attachment preview"/>}<span>{file.name}</span><button type="button" className="icon-button" aria-label="Remove selected image" onClick={() => setFile(null)}><X size={16}/></button></div>}
        {id && resource.data?.complaint?.image && !file && !removeImage && <div className="file-preview"><span>Existing image attached</span><button type="button" className="text-link" onClick={() => setRemoveImage(true)}>Remove</button></div>}
      </div>
      <div className="form-actions"><Link className="button secondary" to={id ? '/complaints/'+id : '/complaints'}>Cancel</Link><button className="button primary" disabled={busy}><Send size={17}/> {busy ? 'Saving…' : id ? 'Save changes' : 'Submit complaint'}</button></div>
    </form></section>
  </>;
}