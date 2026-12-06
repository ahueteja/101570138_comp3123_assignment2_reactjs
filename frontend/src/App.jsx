import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, Outlet, Route, Routes, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { api, employees, errorMessage, pictureURL } from './api/client';
import { useAuth } from './auth/AuthContext';

function Icon({ name, size = 20 }) {
  const paths = {
    people: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M22 21v-2a4 4 0 0 0-3-3.87"/><circle cx="9" cy="7" r="4"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></>,
    plus: <path d="M12 5v14M5 12h14"/>,
    search: <><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></>,
    edit: <><path d="m16 3 5 5-12 12-6 1 1-6Z"/><path d="m14 5 5 5"/></>,
    trash: <><path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7"/></>,
    logout: <><path d="M9 21H4V3h5M14 8l5 4-5 4M8 12h11"/></>,
    briefcase: <><rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V3h8v4M3 12h18M10 12v3h4v-3"/></>,
    check: <path d="m5 12 4 4L19 6"/>,
    eye: <><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name] || paths.people}</svg>;
}
function Brand() { return <Link to="/employees" className="brand"><span className="brand-mark"><Icon name="people" size={23}/></span>PeopleDesk<span className="brand-dot">.</span></Link>; }
function Alert({ children, success = false }) { return children ? <div className={`alert ${success ? 'success' : ''}`} role={success ? 'status' : 'alert'}>{children}</div> : null; }
function Avatar({ employee, large = false }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [employee.profile_picture]);
  return employee.profile_picture && !failed
    ? <img className={`avatar ${large ? 'large' : ''}`} src={pictureURL(employee.profile_picture)} alt={`${employee.first_name} ${employee.last_name}`} onError={() => setFailed(true)}/>
    : <span className={`avatar initials ${large ? 'large' : ''}`} aria-label="No profile picture">{employee.first_name?.[0]}{employee.last_name?.[0]}</span>;
}
const money = value => new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD', maximumFractionDigits: 2 }).format(value);
const date = value => new Intl.DateTimeFormat('en-CA', { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(value));
function Protected() {
  const { token } = useAuth();
  return token ? <Outlet/> : <Navigate to="/login" replace/>;
}
function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  return <div className="app-shell">
    <aside className="sidebar"><Brand/><div className="workspace-label">WORKSPACE</div><nav aria-label="Main navigation"><Link to="/employees" className={location.pathname === '/employees' ? 'nav-item active' : 'nav-item'}><Icon name="people"/>Employees</Link><Link to="/employees/add" className={location.pathname === '/employees/add' ? 'nav-item active' : 'nav-item'}><Icon name="plus"/>Add employee</Link></nav><div className="sidebar-bottom"><div className="assignment-tag">COMP 3123 · Assignment 2</div><div className="account"><span className="user-avatar">{user?.username?.[0]?.toUpperCase() || 'U'}</span><div><strong>{user?.username || 'My account'}</strong><span>Personal workspace</span></div></div><button className="logout" onClick={() => { logout(); navigate('/login', { replace: true }); }}><Icon name="logout"/>Log out</button></div></aside>
    <div className="main-shell"><header className="topbar"><span>Employee management</span><span className="workspace-chip">Your workspace</span></header><main className="main"><Outlet/></main><footer>PeopleDesk · COMP 3123 · 101570138</footer></div>
  </div>;
}
function AuthPage({ signup = false }) {
  const { token, login, sessionMessage, setSessionMessage } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', email: '', identifier: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  if (token) return <Navigate to="/employees" replace/>;
  async function submit(event) {
    event.preventDefault(); setError('');
    if (signup && !/^[A-Za-z0-9_]{3,40}$/.test(form.username)) return setError('Username must be 3–40 letters, numbers or underscores.');
    if (signup && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return setError('Enter a valid email address.');
    const bytes = new TextEncoder().encode(form.password).length;
    if ((signup && form.password.length < 8) || bytes > 72) return setError('Password must have at least 8 characters and use no more than 72 UTF-8 bytes.');
    setBusy(true);
    try {
      if (signup) {
        await api.post('/user/signup', { username: form.username, email: form.email.trim(), password: form.password });
        setSessionMessage('Account created. Sign in to your new workspace.'); navigate('/login', { replace: true });
      } else {
        const identifier = form.identifier.trim();
        const { data } = await api.post('/user/login', { [identifier.includes('@') ? 'email' : 'username']: identifier, password: form.password });
        login(data); navigate('/employees', { replace: true });
      }
    } catch (failure) { setError(errorMessage(failure)); } finally { setBusy(false); }
  }
  const input = (key, value) => setForm(previous => ({ ...previous, [key]: value }));
  return <div className="auth-shell"><section className="auth-story"><Brand/><div className="story-content"><div className="eyebrow light">A LITTLE MORE ORGANIZED.</div><h1>Your people.<br/>One clear view.</h1><p>Keep employee details, profile pictures and team information together in your own workspace.</p><div className="story-feature"><Icon name="check"/>A directory that belongs to you</div><div className="story-feature"><Icon name="check"/>Simple search. Easier updates.</div></div><span className="story-footer">COMP 3123 · Full stack employee management</span></section><main className="auth-main"><div className="auth-card"><div className="eyebrow">WELCOME TO PEOPLEDESK</div><h2>{signup ? 'Create your account' : 'Welcome back'}</h2><p className="muted">{signup ? 'Start a workspace for the people you manage.' : 'Sign in to manage your employee directory.'}</p><Alert success>{!signup && sessionMessage}</Alert><Alert>{error}</Alert><form onSubmit={submit}>
    {signup ? <><label htmlFor="username">Username</label><input id="username" autoComplete="username" required minLength={3} maxLength={40} value={form.username} onChange={e => input('username', e.target.value)} placeholder="Choose a username"/><label htmlFor="email">Email address</label><input id="email" type="email" autoComplete="email" required maxLength={254} value={form.email} onChange={e => input('email', e.target.value)} placeholder="you@example.com"/></> : <><label htmlFor="identifier">Username or email</label><input id="identifier" autoComplete="username" required maxLength={254} value={form.identifier} onChange={e => input('identifier', e.target.value)} placeholder="Enter your username or email"/></>}
    <label htmlFor="password">Password</label><div className="password-field"><input id="password" type={showPassword ? 'text' : 'password'} autoComplete={signup ? 'new-password' : 'current-password'} required minLength={signup ? 8 : 1} value={form.password} onChange={e => input('password', e.target.value)} placeholder={signup ? 'At least 8 characters' : 'Enter your password'}/><button type="button" className="password-toggle" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(v => !v)}><Icon name="eye"/></button></div>{signup && <p className="field-hint">Use 8 or more characters, up to 72 UTF-8 bytes.</p>}<button className="button primary full" disabled={busy}>{busy ? 'Please wait…' : signup ? 'Create account' : 'Sign in'}</button></form><p className="auth-switch">{signup ? 'Already have an account?' : 'New to PeopleDesk?'} <Link to={signup ? '/login' : '/signup'}>{signup ? 'Sign in' : 'Create an account'}</Link></p></div><span className="auth-bottom">Your employees are visible only in your account.</span></main></div>;
}
function Heading({ eyebrow = 'YOUR WORKSPACE', title, subtitle, children }) {
  return <div className="page-heading"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p className="muted">{subtitle}</p></div>{children}</div>;
}
function DeleteDialog({ employee, onClose, onDeleted }) {
  const dialog = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => { dialog.current.showModal(); }, []);
  async function remove() {
    setBusy(true); setError('');
    try { await employees.remove(employee._id); onDeleted(); } catch (failure) { setError(errorMessage(failure)); setBusy(false); }
  }
  return <dialog ref={dialog} onCancel={e => { if (busy) e.preventDefault(); else onClose(); }} aria-labelledby="delete-title"><div className="delete-symbol"><Icon name="trash" size={27}/></div><h2 id="delete-title">Delete employee?</h2><p>This will permanently remove <strong>{employee.first_name} {employee.last_name}</strong> and their profile picture from your directory.</p><Alert>{error}</Alert><div className="form-actions"><button autoFocus className="button secondary" disabled={busy} onClick={onClose}>Cancel</button><button className="button danger" disabled={busy} onClick={remove}>{busy ? 'Deleting…' : 'Delete employee'}</button></div></dialog>;
}
function EmployeeList() {
  const [params, setParams] = useSearchParams();
  const [department, setDepartment] = useState(params.get('department') || '');
  const [position, setPosition] = useState(params.get('position') || '');
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  const [deleting, setDeleting] = useState(null);
  const location = useLocation();
  const [notice, setNotice] = useState(location.state?.message || '');
  const query = params.toString();
  useEffect(() => {
    setDepartment(params.get('department') || ''); setPosition(params.get('position') || '');
  }, [query]);
  useEffect(() => {
    let active = true; setLoading(true); setError('');
    employees.list(Object.fromEntries(new URLSearchParams(query))).then(response => { if (active) setData(response.data); }).catch(failure => { if (active) setError(errorMessage(failure)); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [query, revision]);
  function search(event) {
    event.preventDefault(); const filters = {};
    if (department.trim()) filters.department = department.trim();
    if (position.trim()) filters.position = position.trim();
    setParams(filters); setNotice(''); setRevision(v => v + 1);
  }
  const searching = !!query;
  return <><Heading title="Employees" subtitle="A clear view of the people in your workspace."><Link className="button primary" to="/employees/add"><Icon name="plus"/>Add employee</Link></Heading><Alert success>{notice}</Alert>
    <section className="directory-summary" aria-label="Directory summary"><div className="summary-icon"><Icon name="people" size={26}/></div><div><span className="muted">{searching ? 'Matching employees' : 'Total employees'}</span><strong>{loading || error ? '—' : data.length}</strong></div><div className="summary-divider"/><div className="summary-caption"><strong>{searching ? 'Search results' : 'Your employee directory'}</strong><span>{searching ? 'Filtered by department and position' : 'Add, view and manage employee information'}</span></div></section>
    <section className="panel"><div className="panel-title"><h2>Employee directory</h2><span className="count-badge">{loading ? 'Loading' : error ? 'Unavailable' : `${data.length} ${data.length === 1 ? 'employee' : 'employees'}`}</span></div><form className="search-form" onSubmit={search}><div><label htmlFor="department-search">Department</label><input id="department-search" placeholder="e.g. Engineering" maxLength={100} value={department} onChange={e => setDepartment(e.target.value)}/></div><div><label htmlFor="position-search">Position</label><input id="position-search" placeholder="e.g. Developer" maxLength={100} value={position} onChange={e => setPosition(e.target.value)}/></div><button className="button primary" type="submit" disabled={loading}><Icon name="search"/>Search</button><button className="button secondary" type="button" onClick={() => { setParams({}); setDepartment(''); setPosition(''); setNotice(''); }}>Clear</button></form>
      {loading ? <div className="empty-state" role="status"><span className="spinner"/>Loading your employees…</div> : error ? <div className="empty-state"><Alert>{error}</Alert><button className="button secondary" onClick={() => setRevision(v => v + 1)}>Try again</button></div> : data.length === 0 ? <div className="empty-state"><span className="empty-icon"><Icon name={searching ? 'search' : 'people'} size={34}/></span><h3>{searching ? 'No matching employees' : 'No employees yet'}</h3><p>{searching ? 'Try another department or position, or clear your search.' : 'Add your first employee to start building your directory.'}</p>{!searching && <Link className="button primary" to="/employees/add">Add employee</Link>}</div> : <div className="table-scroll"><table><thead><tr><th scope="col">Employee</th><th scope="col">Position</th><th scope="col">Department</th><th scope="col">Joined</th><th scope="col" className="right">Actions</th></tr></thead><tbody>{data.map(employee => <tr key={employee._id}><td><div className="employee-cell"><Avatar employee={employee}/><div><Link className="employee-name" to={`/employees/${employee._id}`}>{employee.first_name} {employee.last_name}</Link><span>{employee.email}</span></div></div></td><td>{employee.position}</td><td><span className="department-tag">{employee.department}</span></td><td className="nowrap">{date(employee.date_of_joining)}</td><td><div className="row-actions"><Link className="icon-button" aria-label={`View ${employee.first_name}`} title="View details" to={`/employees/${employee._id}`}><Icon name="eye" size={18}/></Link><Link className="icon-button" aria-label={`Edit ${employee.first_name}`} title="Edit employee" to={`/employees/${employee._id}/edit`}><Icon name="edit" size={18}/></Link><button className="icon-button delete" aria-label={`Delete ${employee.first_name}`} title="Delete employee" onClick={() => setDeleting(employee)}><Icon name="trash" size={18}/></button></div></td></tr>)}</tbody></table></div>}
      <div className="table-footer">{searching ? 'Search is applied to your employees only.' : 'Only employees created by your account appear here.'}</div></section>{deleting && <DeleteDialog employee={deleting} onClose={() => setDeleting(null)} onDeleted={() => { setDeleting(null); setNotice('Employee deleted successfully.'); setRevision(v => v + 1); }}/>}</>;
}
const emptyEmployee = { first_name: '', last_name: '', email: '', position: '', department: '', salary: '', date_of_joining: '' };
function EmployeeForm({ editing = false }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(emptyEmployee);
  const [loading, setLoading] = useState(editing);
  const [loadError, setLoadError] = useState('');
  const [error, setError] = useState('');
  const [fileError, setFileError] = useState('');
  const [file, setFile] = useState(null);
  const [storedPicture, setStoredPicture] = useState('');
  const [preview, setPreview] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!editing) return;
    setLoading(true); setLoadError('');
    let active = true;
    employees.get(id).then(({ data }) => {
      if (!active) return;
      setForm(Object.fromEntries(Object.keys(emptyEmployee).map(key => [key, key === 'date_of_joining' ? data[key].slice(0, 10) : String(data[key])]))); setStoredPicture(data.profile_picture);
    }).catch(failure => { if (active) setLoadError(errorMessage(failure)); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [editing, id]);
  useEffect(() => {
    if (!file) { setPreview(''); return; }
    const url = URL.createObjectURL(file); setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  function choose(event) {
    const selected = event.target.files[0]; setFileError(''); setFile(null);
    if (!selected) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(selected.type)) { setFileError('Choose a JPEG, PNG or WebP image.'); event.target.value = ''; return; }
    if (selected.size > 2 * 1024 * 1024) { setFileError('Profile picture must be 2 MB or smaller.'); event.target.value = ''; return; }
    setFile(selected);
  }
  async function submit(event) {
    event.preventDefault(); setError('');
    if (fileError) return setError('Choose a valid profile picture or clear the selection before saving.');
    if (Object.values(form).some(value => !String(value).trim())) return setError('Complete every required field.');
    if (!Number.isFinite(Number(form.salary)) || Number(form.salary) < 0 || Number(form.salary) > 1000000000) return setError('Salary must be between 0 and 1,000,000,000.');
    const payload = new FormData();
    for (const [key, value] of Object.entries(form)) payload.append(key, String(value).trim());
    if (file) payload.append('profile_picture', file);
    setBusy(true);
    try {
      if (editing) await employees.update(id, payload); else await employees.create(payload);
      navigate('/employees', { state: { message: editing ? 'Employee updated successfully.' : 'Employee added successfully.' } });
    } catch (failure) { setError(errorMessage(failure)); } finally { setBusy(false); }
  }
  function field(key, label, type = 'text') {
    return <div className="field"><label htmlFor={key}>{label} <span aria-hidden="true">*</span></label><input id={key} name={key} type={type} required value={form[key]} maxLength={type === 'text' ? (['first_name', 'last_name'].includes(key) ? 80 : 100) : type === 'email' ? 254 : undefined} min={type === 'number' ? 0 : undefined} max={type === 'number' ? 1000000000 : undefined} step={type === 'number' ? '0.01' : undefined} onChange={e => setForm(previous => ({ ...previous, [key]: e.target.value }))}/></div>;
  }
  return <><Link className="back-link" to="/employees">Back to employees</Link><Heading eyebrow="EMPLOYEE DIRECTORY" title={editing ? 'Edit employee' : 'Add employee'} subtitle={editing ? 'Keep this employee’s information up to date.' : 'Add a new person to your employee directory.'}/>{loading ? <div role="status" className="panel empty-state">Loading employee…</div> : loadError ? <Alert>{loadError}</Alert> : <form onSubmit={submit} className="employee-form"><section className="panel form-panel"><h2>Employee information</h2><p className="muted">Fields marked * are required.</p><Alert>{error}</Alert><div className="form-grid">{field('first_name', 'First name')}{field('last_name', 'Last name')}{field('email', 'Email address', 'email')}{field('position', 'Position')}{field('department', 'Department')}{field('salary', 'Annual salary (CAD)', 'number')}{field('date_of_joining', 'Date of joining', 'date')}</div><div className="form-actions"><Link className="button secondary" to="/employees">Cancel</Link><button className="button primary" disabled={busy || !!fileError}>{busy ? 'Saving…' : editing ? 'Save changes' : 'Add employee'}</button></div></section><section className="panel picture-panel"><h2>Profile picture</h2><p className="muted">Put a face to the name.</p>{preview ? <img className="upload-preview" src={preview} alt="Selected profile picture preview"/> : <Avatar employee={{ ...form, profile_picture: storedPicture }} large/>}<label htmlFor="profile_picture" className="file-label">Choose profile picture</label><input id="profile_picture" type="file" accept="image/jpeg,image/png,image/webp" onChange={choose}/><p className="field-hint">JPEG, PNG or WebP · Maximum 2 MB<br/>A preview appears before you save.</p>{file && <span className="selected-file">{file.name}</span>}<Alert>{fileError}</Alert>{(file || fileError) && <button type="button" className="text-button" onClick={() => { setFile(null); setFileError(''); document.getElementById('profile_picture').value = ''; }}>Clear selection</button>}</section></form>}</>;
}
function EmployeeDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [employee, setEmployee] = useState(null);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false);
  useEffect(() => {
    let active = true; setEmployee(null); setError('');
    employees.get(id).then(({ data }) => { if (active) setEmployee(data); }).catch(failure => { if (active) setError(errorMessage(failure)); });
    return () => { active = false; };
  }, [id]);
  return <><Link className="back-link" to="/employees">Back to employees</Link><Heading eyebrow="EMPLOYEE DIRECTORY" title="Employee details" subtitle="Profile and employment information."/><Alert>{error}</Alert>{!employee && !error && <div className="panel empty-state" role="status">Loading employee…</div>}{employee && <section className="panel detail-panel"><div className="profile-header"><Avatar employee={employee} large/><div><span className="department-tag">{employee.department}</span><h2>{employee.first_name} {employee.last_name}</h2><p className="muted">{employee.position}</p></div><Link className="button primary" to={`/employees/${id}/edit`}><Icon name="edit"/>Edit employee</Link></div><dl className="detail-grid">{[['Email address', employee.email], ['Position', employee.position], ['Department', employee.department], ['Annual salary', money(employee.salary)], ['Date of joining', date(employee.date_of_joining)], ['Created', date(employee.created_at)], ['Last updated', date(employee.updated_at)], ['Employee ID', employee._id]].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl><div className="detail-bottom"><span className="muted">This employee belongs to your workspace.</span><button className="button danger-outline" onClick={() => setDeleting(true)}><Icon name="trash"/>Delete employee</button></div></section>}{deleting && <DeleteDialog employee={employee} onClose={() => setDeleting(false)} onDeleted={() => navigate('/employees', { state: { message: 'Employee deleted successfully.' } })}/>}</>;
}
function NotFound() { return <main className="not-found"><Brand/><div className="eyebrow">PAGE NOT FOUND</div><h1>We couldn’t find that page.</h1><p className="muted">Check the address or return to your employee directory.</p><Link className="button primary" to="/employees">Go to employees</Link></main>; }
export default function App() {
  return <Routes><Route path="/" element={<Navigate to="/employees" replace/>}/><Route path="/login" element={<AuthPage key="login"/>}/><Route path="/signup" element={<AuthPage key="signup" signup/>}/><Route element={<Protected/>}><Route element={<Layout/>}><Route path="/employees" element={<EmployeeList/>}/><Route path="/employees/add" element={<EmployeeForm key="add"/>}/><Route path="/employees/:id/edit" element={<EmployeeForm key="edit" editing/>}/><Route path="/employees/:id" element={<EmployeeDetail/>}/></Route></Route><Route path="*" element={<NotFound/>}/></Routes>;
}
