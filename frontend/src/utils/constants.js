export const categories = ['Classroom', 'Electricity', 'Internet & Wi-Fi', 'Laboratory', 'Hostel', 'Water Supply', 'Cleanliness', 'Other'];
export const statuses = ['Pending', 'In Progress', 'Resolved', 'Rejected'];
export const priorities = ['Low', 'Medium', 'High'];
export const formatDate = value => value ? new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(value)) : '—';
export const shortDate = value => new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date(value));