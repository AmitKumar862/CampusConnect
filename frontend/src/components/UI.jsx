import React from 'react';
import { LoaderCircle, Inbox } from 'lucide-react';
export function Badge({ value, kind = 'status' }) {
  const cls = String(value).toLowerCase().replaceAll(' ', '-');
  return <span className={'badge '+kind+'-'+cls}><span className="badge-dot"/>{value}</span>;
}
export function Loading() {
  return <div className="loading-screen" role="status"><LoaderCircle className="spin" size={26}/> <span>Loading CampusConnect…</span></div>;
}
export function Skeleton() {
  return <div className="skeleton-group" role="status" aria-label="Loading"><div className="skeleton sk-title"/><div className="skeleton sk-block"/><div className="skeleton sk-block"/></div>;
}
export function Empty({ title = 'Nothing here yet', text = 'New items will appear here.', children }) {
  return <div className="empty"><span className="empty-icon"><Inbox size={24}/></span><h3>{title}</h3><p>{text}</p>{children}</div>;
}
export function ErrorBanner({ message }) {
  return message ? <div className="error-banner" role="alert">{message}</div> : null;
}
export function PageHeading({ eyebrow, title, description, action }) {
  return <div className="page-heading"><div>{eyebrow && <div className="eyebrow">{eyebrow}</div>}<h1>{title}</h1>{description && <p>{description}</p>}</div>{action}</div>;
}