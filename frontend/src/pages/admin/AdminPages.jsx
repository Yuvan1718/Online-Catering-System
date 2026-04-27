// frontend/src/pages/admin/AdminPages.jsx
// All admin pages in one file for clean imports
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { menuAPI, packagesAPI, categoriesAPI, enquiriesAPI, settingsAPI } from '../../utils/api';
import toast from 'react-hot-toast';
import {
  Btn, Badge, Modal, Field, Input, Textarea, Select,
  StatCard, PageHeader, EmptyState, LoadingScreen, ConfirmDialog
} from '../../components/shared/UI';

/* ═══════════════════════════════════════════════
   LOGIN
═══════════════════════════════════════════════ */
export function AdminLogin() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login, isAdmin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => { if (isAdmin) navigate('/admin'); }, [isAdmin]);
  const submit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) return toast.error('Fill in all fields');
    setLoading(true);
    try {
      await login(form.email, form.password);
      toast.success('Welcome back!');
      navigate('/admin');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Invalid credentials');
    } finally { setLoading(false); }
  };

  return (
    <div className="page-shell centered" style={{
      minHeight: '100vh', background: 'var(--dark)', padding: 20
    }}>
      <div className="card-panel" style={{
        width: '100%', maxWidth: 420, overflow: 'hidden'
      }}>
        <div style={{
          background: 'var(--dark)', padding: '32px 36px',
          textAlign: 'center', borderBottom: '3px solid var(--saffron)'
        }}>
          <div style={{
            fontFamily: 'Cormorant Garamond', fontSize: '2rem', fontWeight: 700,
            color: 'var(--gold)', marginBottom: 4
          }}>
            Spice <span style={{ color: 'var(--saffron)' }}>Route</span>
          </div>
          <div style={{
            color: 'rgba(255,255,255,0.4)', fontSize: '0.75rem',
            letterSpacing: '0.15em', textTransform: 'uppercase'
          }}>Admin Panel</div>
        </div>
        <form onSubmit={submit} style={{ padding: '32px 36px' }}>
          <Field label="email" required>
            <Input value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              placeholder="admin" autoComplete="email" />
          </Field>
          <Field label="Password" required>
            <Input type="password" value={form.password}
              onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
              placeholder="••••••••" autoComplete="current-password" />
          </Field>
          <Btn type="submit" loading={loading} style={{
            display: 'block', width: '100%',
            textAlign: 'center', marginTop: 8
          }}>Sign In</Btn>
        </form>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════
   DASHBOARD
═══════════════════════════════════════════════ */
export function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [menuCount, setMenuCount] = useState(0);
  const [pkgCount, setPkgCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      enquiriesAPI.getStats().catch(() => ({ data: {} })),
      menuAPI.getAll({ all: true }).catch(() => ({ data: [] })),
      packagesAPI.getAll(true).catch(() => ({ data: [] })),
    ])
      .then(([s, m, p]) => {
        setStats(s.data || {});
        setMenuCount(m.data?.length || 0);
        setPkgCount((p.data || []).filter(x => x.active).length);
      })
      .catch(() => toast.error('Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingScreen />;

  const t = stats?.totals || {};
  return (
    <div>
      <PageHeader title="Dashboard" subtitle="Overview of your catering business" />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 16, marginBottom: 28 }}>
        <StatCard label="Total Enquiries" value={t.total} icon="📋" color="var(--saffron)" />
        <StatCard label="Confirmed Events" value={t.confirmed} icon="✅" color="var(--success)" />
        <StatCard label="Pending Enquiries" value={t.pending} icon="⏳" color="var(--warning)" />
        <StatCard label="Active Menu Items" value={menuCount} icon="🍽️" color="var(--info)" />
        <StatCard label="Active Packages" value={pkgCount} icon="📦" color="var(--gold)" />
        <StatCard label="This Month" value={t.this_month} icon="📅" color="#7C3AED" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 20, flexWrap: 'wrap' }}>
        {/* Recent Enquiries */}
        <div style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 8, padding: 22 }}>
          <div style={{ fontWeight: 600, color: 'var(--dark)', marginBottom: 18 }}>Recent Enquiries</div>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead><tr style={{ borderBottom: '2px solid var(--border)' }}>
              {['Name', 'Event', 'Guests', 'Package', 'Status'].map(h => (
                <th key={h} style={{
                  textAlign: 'left', padding: '6px 10px', fontSize: '0.68rem',
                  letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--muted)', fontWeight: 600
                }}>{h}</th>
              ))}
            </tr></thead>
            <tbody>
              {(stats?.recentEnquiries || []).map(e => (
                <tr key={e.id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '10px', fontSize: '0.84rem', fontWeight: 500 }}>{e.name}</td>
                  <td style={{ padding: '10px', fontSize: '0.8rem', color: 'var(--muted)' }}>{e.event_type}</td>
                  <td style={{ padding: '10px', fontSize: '0.8rem', color: 'var(--muted)' }}>{e.guests || '—'}</td>
                  <td style={{ padding: '10px', fontSize: '0.8rem', color: 'var(--muted)' }}>{e.package_name || '—'}</td>
                  <td style={{ padding: '10px' }}><Badge>{e.status}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Package popularity */}
        <div style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 8, padding: 22 }}>
          <div style={{ fontWeight: 600, color: 'var(--dark)', marginBottom: 18 }}>Package Popularity</div>
          {(stats?.pkgStats || []).map(p => {
            const total = stats.pkgStats.reduce((a, x) => a + parseInt(x.count), 0);
            const pct = total ? Math.round((parseInt(p.count) / total) * 100) : 0;
            return (
              <div key={p.pkg} style={{ marginBottom: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: 500 }}>{p.pkg}</span>
                  <span style={{ fontSize: '0.76rem', color: 'var(--muted)' }}>{p.count}</span>
                </div>
                <div style={{ height: 5, background: 'var(--border)', borderRadius: 3, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${pct}%`, background: 'var(--saffron)', borderRadius: 3 }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════
   MENU ITEMS
═══════════════════════════════════════════════ */
export function AdminMenu() {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [delId, setDelId] = useState(null);

  const blank = { name: '', category_id: '', price: '', unit: 'tray', badge: 'Veg', description: '', image_url: '', active: true };
  const [form, setForm] = useState(blank);
  const setF = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const load = () => {
    setLoading(true);
    Promise.all([menuAPI.getAll({ all: true }), categoriesAPI.getAll(true)])
      .then(([m, c]) => { setItems(m.data); setCategories(c.data); })
      .catch((err) => { console.error(err); toast.error('Failed to load'); })
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const openNew = () => { setEditing(null); setForm(blank); setShowForm(true); };
  const openEdit = (item) => { setEditing(item.id); setForm({ ...item, category_id: item.category_id || '' }); setShowForm(true); };

  const save = async () => {
    if (!form.name || !form.price) return toast.error('Name and price required');
    try {
      if (editing) await menuAPI.update(editing, form);
      else await menuAPI.create(form);
      toast.success(editing ? 'Item updated' : 'Item created');
      setShowForm(false); load();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Save failed');
      console.error("MENU ITEM SAVE ERROR:", err); // ✅ IMPORTANT
    }
  };

  const del = async (id) => {
    try { await menuAPI.remove(id); toast.success('Item deleted'); load(); }
    catch { toast.error('Delete failed'); }
  };

  const toggle = async (id) => {
    try {
      const res = await menuAPI.toggle(id);
      setItems(items.map(i => i.id === id ? { ...i, active: res.data.active } : i));
    } catch { toast.error('Toggle failed'); }
  };

  const filtered = items.filter(i =>
    (filterCat === 'all' || String(i.category_id) === String(filterCat)) &&
    (i.name.toLowerCase().includes(search.toLowerCase()) ||
      (i.description || '').toLowerCase().includes(search.toLowerCase()))
  );

  if (loading) return <LoadingScreen />;

  return (
    <div>
      <PageHeader title="Menu Items" subtitle={`${items.length} items total`}
        action={<Btn onClick={openNew}>+ Add Item</Btn>} />

      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
        <Input placeholder="Search items..." value={search} onChange={e => setSearch(e.target.value)}
          style={{ maxWidth: 260 }} />
        <Select value={filterCat} onChange={e => setFilterCat(e.target.value)} style={{ maxWidth: 200 }}>
          <option value="all">All Categories</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </Select>
      </div>

      <div style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 8, overflow: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 640 }}>
          <thead><tr style={{ background: '#FAFAFA', borderBottom: '2px solid var(--border)' }}>
            {['Item', 'Category', 'Price', 'Badge', 'Status', 'Actions'].map(h => (
              <th key={h} style={{
                textAlign: 'left', padding: '12px 16px', fontSize: '0.68rem',
                letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--muted)', fontWeight: 600
              }}>{h}</th>
            ))}
          </tr></thead>
          <tbody>
            {filtered.length === 0 && (
              <tr><td colSpan={6} style={{ padding: 32, textAlign: 'center', color: 'var(--muted)' }}>No items found.</td></tr>
            )}
            {filtered.map(item => (
              <tr key={item.id} style={{ borderBottom: '1px solid var(--border)' }}
                onMouseEnter={e => e.currentTarget.style.background = '#FAFAFA'}
                onMouseLeave={e => e.currentTarget.style.background = ''}>
                <td style={{ padding: '12px 16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    {item.image_url && <img src={item.image_url} alt="" style={{ width: 38, height: 38, borderRadius: 3, objectFit: 'cover' }} onError={e => e.target.style.display = 'none'} />}
                    <div style={{ fontWeight: 500, fontSize: '0.86rem' }}>{item.name}</div>
                  </div>
                </td>
                <td style={{ padding: '12px 16px', fontSize: '0.8rem', color: 'var(--muted)' }}>{item.category_name || '—'}</td>
                <td style={{
                  padding: '12px 16px', fontFamily: 'Cormorant Garamond',
                  fontWeight: 600, fontSize: '1.05rem', color: 'var(--saffron)'
                }}>
                  ${item.price}<span style={{ fontFamily: 'DM Sans', fontSize: '0.65rem', color: 'var(--muted)', fontWeight: 400 }}>/{item.unit}</span>
                </td>
                <td style={{ padding: '12px 16px' }}><Badge>{item.badge}</Badge></td>
                <td style={{ padding: '12px 16px' }}>
                  <button onClick={() => toggle(item.id)} style={{
                    background: item.active ? 'rgba(22,163,74,0.1)' : 'rgba(107,114,128,0.1)',
                    color: item.active ? 'var(--success)' : '#6B7280', border: 'none',
                    padding: '3px 10px', borderRadius: 20, fontSize: '0.7rem', fontWeight: 600, cursor: 'pointer'
                  }}>
                    {item.active ? 'Active' : 'Inactive'}
                  </button>
                </td>
                <td style={{ padding: '12px 16px' }}>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <Btn variant="ghost" size="sm" onClick={() => openEdit(item)}>Edit</Btn>
                    <Btn variant="danger" size="sm" onClick={() => setDelId(item.id)}>Delete</Btn>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* FORM MODAL */}
      <Modal open={showForm} onClose={() => setShowForm(false)}
        title={editing ? 'Edit Menu Item' : 'Add Menu Item'}>
        <Field label="Name" required><Input value={form.name || ''} onChange={e => setF('name', e.target.value)} /></Field>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          <Field label="Category">
            <Select value={form.category_id} onChange={e => setF('category_id', e.target.value)}>
              <option value="">Uncategorized</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </Select>
          </Field>
          <Field label="Badge">
            <Select value={form.badge} onChange={e => setF('badge', e.target.value)}>
              {['Veg', 'Non-Veg', 'Vegan'].map(b => <option key={b}>{b}</option>)}
            </Select>
          </Field>
          <Field label="Price ($)" required>
            <Input type="number" value={form.price} onChange={e => setF('price', e.target.value)} />
          </Field>
          <Field label="Unit">
            <Select value={form.unit} onChange={e => setF('unit', e.target.value)}>
              {['tray', 'lb', 'dozen', 'piece', 'gallon', 'urn', 'serving'].map(u => <option key={u}>{u}</option>)}
            </Select>
          </Field>
        </div>
        <Field label="Description"><Textarea value={form.description} onChange={e => setF('description', e.target.value)} /></Field>
        <Field label="Image URL"><Input value={form.image_url} onChange={e => setF('image_url', e.target.value)} placeholder="https://..." /></Field>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.84rem', cursor: 'pointer', marginBottom: 20 }}>
          <input type="checkbox" checked={form.active} onChange={e => setF('active', e.target.checked)}
            style={{ width: 16, height: 16, accentColor: 'var(--saffron)' }} />
          Active (visible on menu)
        </label>
        <div style={{ display: 'flex', gap: 10 }}>
          <Btn onClick={save} style={{ flex: 1, textAlign: 'center' }}>{editing ? 'Save Changes' : 'Add Item'}</Btn>
          <Btn variant="ghost" onClick={() => setShowForm(false)} style={{ flex: 1, textAlign: 'center' }}>Cancel</Btn>
        </div>
      </Modal>

      <ConfirmDialog open={!!delId} onClose={() => setDelId(null)} onConfirm={() => del(delId)}
        title="Delete Menu Item" message="This item will be permanently deleted. Continue?" />
    </div>
  );
}

/* ═══════════════════════════════════════════════
   CATEGORIES
═══════════════════════════════════════════════ */
export function AdminCategories() {
  const [cats, setCats] = useState([]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newName, setNewName] = useState('');
  const [editing, setEditing] = useState(null); // {id, name}
  const [delId, setDelId] = useState(null);

  const load = () => {
    Promise.all([categoriesAPI.getAll(true), menuAPI.getAll({ all: true })])
      .then(([c, m]) => { setCats(c.data); setItems(m.data); })
      .catch(() => toast.error('Failed to load'))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const add = async () => {
    if (!newName.trim()) return;
    try {
      await categoriesAPI.create({ name: newName.trim() });
      setNewName(''); load(); toast.success('Category added');
    } catch (err) { toast.error(err.response?.data?.error || 'Failed'); console.error("ADD CATEGORY ERROR:", err); }
  };

  const update = async (id, name) => {
    try { await categoriesAPI.update(id, { name }); setEditing(null); load(); toast.success('Updated'); }
    catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
  };

  const del = async (id) => {
    try { await categoriesAPI.remove(id); load(); toast.success('Deleted'); }
    catch (err) { toast.error(err.response?.data?.error || 'Cannot delete'); }
  };

  const toggle = async (id, active) => {
    try { await categoriesAPI.update(id, { active: !active }); load(); }
    catch { toast.error('Failed'); }
  };

  if (loading) return <LoadingScreen />;

  return (
    <div style={{ maxWidth: 640 }}>
      <PageHeader title="Categories" subtitle="Organize your menu into sections" />
      <div style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 8, padding: 24 }}>
        <div style={{ display: 'flex', gap: 10, marginBottom: 24 }}>
          <Input placeholder="New category name..." value={newName}
            onChange={e => setNewName(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && add()} style={{ flex: 1 }} />
          <Btn onClick={add}>Add</Btn>
        </div>
        {cats.map((c, i) => {
          const count = items.filter(m => m.category_id === c.id).length;
          return (
            <div key={c.id} style={{
              display: 'flex', alignItems: 'center', gap: 12,
              padding: '12px 0', borderBottom: i < cats.length - 1 ? '1px solid var(--border)' : 'none'
            }}>
              <span style={{ color: 'var(--muted)', fontSize: '0.76rem', width: 22, textAlign: 'right', flexShrink: 0 }}>{i + 1}</span>
              {editing?.id === c.id ? (
                <>
                  <Input value={editing.name} onChange={e => setEditing({ ...editing, name: e.target.value })}
                    onKeyDown={e => { if (e.key === 'Enter') update(c.id, editing.name); if (e.key === 'Escape') setEditing(null); }}
                    style={{ flex: 1, fontSize: '0.88rem' }} autoFocus />
                  <Btn size="sm" onClick={() => update(c.id, editing.name)}>Save</Btn>
                  <Btn size="sm" variant="ghost" onClick={() => setEditing(null)}>Cancel</Btn>
                </>
              ) : (
                <>
                  <span style={{ flex: 1, fontWeight: 500 }}>{c.name}</span>
                  <span style={{
                    background: 'rgba(14,165,233,0.1)', color: 'var(--saffron)',
                    fontSize: '0.68rem', fontWeight: 600, padding: '2px 8px', borderRadius: 10
                  }}>{count}</span>
                  <button onClick={() => toggle(c.id, c.active)} style={{
                    background: c.active ? 'rgba(22,163,74,0.1)' : 'rgba(107,114,128,0.1)',
                    color: c.active ? 'var(--success)' : '#6B7280', border: 'none',
                    padding: '3px 8px', borderRadius: 10, fontSize: '0.68rem', fontWeight: 600, cursor: 'pointer'
                  }}>
                    {c.active ? 'Active' : 'Off'}
                  </button>
                  <Btn size="sm" variant="ghost" onClick={() => setEditing({ id: c.id, name: c.name })}>Edit</Btn>
                  <Btn size="sm" variant="danger" onClick={() => setDelId(c.id)}>Del</Btn>
                </>
              )}
            </div>
          );
        })}
      </div>
      <ConfirmDialog open={!!delId} onClose={() => setDelId(null)} onConfirm={() => del(delId)}
        title="Delete Category"
        message="Deleting a category with menu items is not allowed. Make sure items are moved or deleted first." />
    </div>
  );
}

/* ═══════════════════════════════════════════════
   PACKAGES
═══════════════════════════════════════════════ */
export function AdminPackages() {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [delId, setDelId] = useState(null);

  const blank = {
    name: '', subtitle: '', price: '', unit: 'per person', badge: '',
    featured: false, active: true, accent_color: '#E8861A', inclusions: ['']
  };
  const [form, setForm] = useState(blank);
  const setF = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const load = () => {
    setLoading(true);
    packagesAPI.getAll(true)
      .then(r => setPackages(r.data))
      .catch(() => toast.error('Failed to load'))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const openNew = () => { setEditing(null); setForm(blank); setShowForm(true); };
  const openEdit = (p) => {
    setEditing(p.id);

    setForm({
      name: p.name || '',
      subtitle: p.subtitle || '',
      price: p.price || '',
      unit: p.unit || 'per person',
      badge: p.badge || '',
      featured: p.featured || false,
      active: p.active ?? true,
      accent_color: p.accent_color || '#E8861A',
      inclusions: (p.inclusions || []).map(i => i?.description || i || '')
    });

    setShowForm(true);
  };

  const save = async () => {
    if (!form.name || !form.price) return toast.error('Name and price required');
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        featured: !!form.featured,
        active: !!form.active,
        inclusions: form.inclusions.filter(i => i && i.trim() !== '')
      };
      if (editing) await packagesAPI.update(editing, payload);
      else await packagesAPI.create(payload);
      toast.success(editing ? 'Package updated' : 'Package created');
      setShowForm(false); load();
    } catch (err) { toast.error(err.response?.data?.error || 'Save failed'); }
  };

  const del = async (id) => {
    try { await packagesAPI.remove(id); toast.success('Deleted'); load(); }
    catch { toast.error('Delete failed'); }
  };

  const toggle = async (id) => {
    try { await packagesAPI.toggle(id); load(); }
    catch { toast.error('Toggle failed'); }
  };

  const setInclusion = (i, v) => setF('inclusions', form.inclusions.map((x, j) => j === i ? v : x));
  const addInclusion = () => setF('inclusions', [...form.inclusions, '']);
  const removeInclusion = (i) => setF('inclusions', form.inclusions.filter((_, j) => j !== i));

  if (loading) return <LoadingScreen />;

  return (
    <div>
      <PageHeader title="Packages" subtitle={`${packages.length} packages`}
        action={<Btn onClick={openNew}>+ Add Package</Btn>} />

      {packages.length === 0 && (
        <EmptyState icon="📦" title="No packages yet" subtitle="Create your first catering package."
          action={<Btn onClick={openNew}>Create Package</Btn>} />
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(290px,1fr))', gap: 18 }}>
        {packages.map(pkg => (
          <div key={pkg.id} style={{
            background: '#fff', border: '1px solid var(--border)',
            borderRadius: 8, padding: 22, borderTop: `4px solid ${pkg.accent_color || 'var(--saffron)'}`,
            transition: 'box-shadow 0.2s'
          }}
            onMouseEnter={e => e.currentTarget.style.boxShadow = '0 8px 28px rgba(0,0,0,0.08)'}
            onMouseLeave={e => e.currentTarget.style.boxShadow = ''}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
              <div>
                <div style={{ fontFamily: 'Cormorant Garamond', fontSize: '1.3rem', fontWeight: 700, marginBottom: 2 }}>{pkg.name}</div>
                <div style={{ fontSize: '0.76rem', color: 'var(--muted)' }}>{pkg.subtitle}</div>
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                {pkg.featured && <span style={{
                  background: 'rgba(56,189,248,0.12)', color: 'var(--gold)',
                  border: '1px solid rgba(56,189,248,0.2)', fontSize: '0.62rem', fontWeight: 700,
                  padding: '2px 7px', borderRadius: 2
                }}>★ Featured</span>}
                <button onClick={() => toggle(pkg.id)} style={{
                  background: pkg.active ? 'rgba(22,163,74,0.1)' : 'rgba(107,114,128,0.1)',
                  color: pkg.active ? 'var(--success)' : '#6B7280', border: 'none',
                  padding: '2px 8px', borderRadius: 10, fontSize: '0.68rem', fontWeight: 600, cursor: 'pointer'
                }}>
                  {pkg.active ? 'Active' : 'Off'}
                </button>
              </div>
            </div>
            <div style={{
              fontFamily: 'Cormorant Garamond', fontSize: '1.6rem', fontWeight: 700,
              color: 'var(--saffron)', marginBottom: 12
            }}>
              ${pkg.price}<span style={{ fontFamily: 'DM Sans', fontSize: '0.7rem', color: 'var(--muted)', fontWeight: 400 }}> /{pkg.unit}</span>
            </div>
            <ul style={{ listStyle: 'none', marginBottom: 16 }}>
              {(pkg.inclusions || []).slice(0, 4).map((inc, i) => (
                <li key={i} style={{
                  fontSize: '0.78rem', color: 'var(--muted)', padding: '2px 0',
                  display: 'flex', alignItems: 'flex-start', gap: 6
                }}>
                  <span style={{ color: 'var(--saffron)', fontSize: '0.45rem', marginTop: 5, flexShrink: 0 }}>✦</span>
                  {inc.description || inc}
                </li>
              ))}
              {(pkg.inclusions || []).length > 4 &&
                <li style={{ fontSize: '0.74rem', color: 'var(--muted)', paddingLeft: 14 }}>
                  +{pkg.inclusions.length - 4} more…
                </li>}
            </ul>
            <div style={{ display: 'flex', gap: 8 }}>
              <Btn variant="ghost" size="sm" style={{ flex: 1 }} onClick={() => openEdit(pkg)}>Edit</Btn>
              <Btn variant="danger" size="sm" style={{ flex: 1 }} onClick={() => setDelId(pkg.id)}>Delete</Btn>
            </div>
          </div>
        ))}
      </div>

      <Modal open={showForm} onClose={() => setShowForm(false)}
        title={editing ? 'Edit Package' : 'Add Package'} width={560}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          <Field label="Package Name" required><Input value={form.name || ''} onChange={e => setF('name', e.target.value)} /></Field>
          <Field label="Subtitle"><Input value={form.subtitle || ''} onChange={e => setF('subtitle', e.target.value)} placeholder="Up to 50 guests" /></Field>
          <Field label="Price ($)" required><Input type="number" value={form.price || ''} onChange={e => setF('price', e.target.value)} /></Field>
          <Field label="Unit">
            <Select value={form.unit} onChange={e => setF('unit', e.target.value)}>
              {['per person', 'flat rate', 'per tray'].map(u => <option key={u}>{u}</option>)}
            </Select>
          </Field>
          <Field label="Badge"><Input value={form.badge || ''} onChange={e => setF('badge', e.target.value)} placeholder="Most Popular" /></Field>
          <Field label="Accent Color">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <input type="color" value={form.accent_color || '#E8861A'} onChange={e => setF('accent_color', e.target.value)}
                style={{ width: 36, height: 36, border: '1px solid var(--border)', borderRadius: 4, cursor: 'pointer', padding: 2 }} />
              <span style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>{form.accent_color}</span>
            </div>
          </Field>
        </div>
        <div style={{ marginTop: 6 }}>
          <label style={{
            display: 'block', fontSize: '0.72rem', fontWeight: 600,
            letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: 8
          }}>
            Inclusions
          </label>
          {form.inclusions.map((inc, i) => (
            <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
              <Input value={inc || ''} onChange={e => setInclusion(i, e.target.value)}
                placeholder={`Inclusion ${i + 1}`} style={{ flex: 1 }} />
              <button onClick={() => removeInclusion(i)} style={{
                background: 'rgba(220,38,38,0.08)',
                color: 'var(--danger)', border: 'none', width: 34, borderRadius: 4, cursor: 'pointer', flexShrink: 0, fontSize: '1rem'
              }}>×</button>
            </div>
          ))}
          <button onClick={addInclusion} style={{
            background: 'none',
            border: '1px dashed var(--border)', color: 'var(--muted)', padding: '7px 14px',
            borderRadius: 4, fontSize: '0.78rem', width: '100%', cursor: 'pointer', marginTop: 2
          }}>
            + Add Inclusion
          </button>
        </div>
        <div style={{ display: 'flex', gap: 20, marginTop: 14 }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.84rem', cursor: 'pointer' }}>
            <input type="checkbox" checked={form.featured} onChange={e => setF('featured', e.target.checked)}
              style={{ width: 16, height: 16, accentColor: 'var(--gold)' }} />Featured
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.84rem', cursor: 'pointer' }}>
            <input type="checkbox" checked={form.active} onChange={e => setF('active', e.target.checked)}
              style={{ width: 16, height: 16, accentColor: 'var(--saffron)' }} />Active
          </label>
        </div>
        <div style={{ display: 'flex', gap: 10, marginTop: 22 }}>
          <Btn onClick={save} style={{ flex: 1, textAlign: 'center' }}>{editing ? 'Save Changes' : 'Add Package'}</Btn>
          <Btn variant="ghost" onClick={() => setShowForm(false)} style={{ flex: 1, textAlign: 'center' }}>Cancel</Btn>
        </div>
      </Modal>

      <ConfirmDialog open={!!delId} onClose={() => setDelId(null)} onConfirm={() => del(delId)}
        title="Delete Package" message="This package will be permanently deleted." />
    </div>
  );
}

/* ═══════════════════════════════════════════════
   ENQUIRIES
═══════════════════════════════════════════════ */
export function AdminEnquiries() {
  const [enquiries, setEnquiries] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [selected, setSelected] = useState(null);
  const [delId, setDelId] = useState(null);
  const [debouncedSearch, setDebouncedSearch] = useState('');
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 500); // wait 500ms after typing stops

    return () => clearTimeout(timer);
  }, [search]);

  const STATUSES = ['All', 'Pending', 'In Discussion', 'Confirmed', 'Cancelled'];

  const load = () => {
    setLoading(true);
    const params = {};
    if (filter !== 'All') params.status = filter;
    if (debouncedSearch) params.search = debouncedSearch;
    enquiriesAPI.getAll(params)
      .then(r => { setEnquiries(r.data.enquiries); setTotal(r.data.total); })
      .catch((err) => { console.error("Error:", err); toast.error('Not Found'); })
      .finally(() => setLoading(false));
  };
  useEffect(load, [filter, debouncedSearch]);

  const updateStatus = async (id, status) => {
    try {
      await enquiriesAPI.updateStatus(id, status);
      setEnquiries(e => e.map(x => x.id === id ? { ...x, status } : x));
      if (selected?.id === id) setSelected(s => ({ ...s, status }));
    } catch (err) {
      console.error(err);
      toast.error('Failed to update status');
    }
  };

  const del = async (id) => {
    try { await enquiriesAPI.remove(id); toast.success('Deleted'); load(); }
    catch { toast.error('Delete failed'); }
  };

  if (loading) return <LoadingScreen />;

  return (
    <div>
      <PageHeader title="Enquiries" subtitle={`${total} total enquiries`} />

      <div style={{ display: 'flex', gap: 8, marginBottom: 18, flexWrap: 'wrap', alignItems: 'center' }}>
        {STATUSES.map(s => (
          <button key={s} onClick={() => setFilter(s)} style={{
            background: filter === s ? (s === 'All' ? 'var(--dark)' : 'rgba(232,134,26,0.1)') : '#fff',
            color: filter === s ? (s === 'All' ? '#fff' : 'var(--saffron)') : 'var(--muted)',
            border: `1px solid ${filter === s ? (s === 'All' ? 'var(--dark)' : 'var(--saffron)') : 'var(--border)'}`,
            padding: '6px 14px', borderRadius: 20, fontSize: '0.76rem', fontWeight: 600, cursor: 'pointer'
          }}>
            {s}
          </button>
        ))}
        <Input
          placeholder="Search name/email..."
          value={searchInput}
          onChange={e => setSearchInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              setSearch(searchInput); // 🔥 trigger API
            }
          }}
          style={{ marginLeft: 'auto', maxWidth: 220 }}
        />
      </div>

      <div style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 8, overflow: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 700 }}>
          <thead><tr style={{ background: '#FAFAFA', borderBottom: '2px solid var(--border)' }}>
            {['Client', 'Event', 'Guests', 'Date', 'Package', 'Status', 'Actions'].map(h => (
              <th key={h} style={{
                textAlign: 'left', padding: '12px 14px', fontSize: '0.67rem',
                letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--muted)', fontWeight: 600
              }}>{h}</th>
            ))}
          </tr></thead>
          <tbody>
            {enquiries.length === 0 && (
              <tr><td colSpan={7} style={{ padding: 32, textAlign: 'center', color: 'var(--muted)' }}>No enquiries found.</td></tr>
            )}
            {enquiries.map(e => (
              <tr key={e.id} style={{ borderBottom: '1px solid var(--border)' }}
                onMouseEnter={ev => ev.currentTarget.style.background = '#FAFAFA'}
                onMouseLeave={ev => ev.currentTarget.style.background = ''}>
                <td style={{ padding: '12px 14px' }}>
                  <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{e.name}</div>
                  <div style={{ fontSize: '0.73rem', color: 'var(--muted)' }}>{e.email}</div>
                </td>
                <td style={{ padding: '12px 14px', fontSize: '0.82rem', color: 'var(--muted)' }}>{e.event_type}</td>
                <td style={{ padding: '12px 14px', fontSize: '0.82rem', fontWeight: 500 }}>{e.guests || '—'}</td>
                <td style={{ padding: '12px 14px', fontSize: '0.78rem', color: 'var(--muted)' }}>{e.event_date || '—'}</td>
                <td style={{ padding: '12px 14px', fontSize: '0.8rem' }}>{e.package_name || '—'}</td>
                <td style={{ padding: '12px 14px' }}>
                  <select value={e.status} onChange={ev => updateStatus(e.id, ev.target.value)}
                    style={{
                      border: '1px solid var(--border)', borderRadius: 4, padding: '4px 8px',
                      fontSize: '0.74rem', fontWeight: 600, outline: 'none', cursor: 'pointer',
                      background: '#fff', color: 'var(--dark)'
                    }}>
                    {['Pending', 'In Discussion', 'Confirmed', 'Cancelled'].map(s => <option key={s}>{s}</option>)}
                  </select>
                </td>
                <td style={{ padding: '12px 14px' }}>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <Btn size="sm" variant="ghost" onClick={() => setSelected(e)}>View</Btn>
                    <Btn size="sm" variant="danger" onClick={() => setDelId(e.id)}>Del</Btn>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Detail Modal */}
      <Modal open={!!selected} onClose={() => setSelected(null)} title="Enquiry Details" width={460}>
        {selected && (
          <div>
            {[['Name', selected.name], ['Email', selected.email], ['Phone', selected.phone || '—'],
            ['Event', selected.event_type], ['Guests', selected.guests || '—'],
            ['Date', selected.event_date || '—'], ['Package', selected.package_name || '—'],
            ['Notes', selected.notes || 'None'], ['Submitted', selected.created_at?.split('T')[0]]
            ].map(([l, v]) => (
              <div key={l} style={{ display: 'flex', padding: '9px 0', borderBottom: '1px solid var(--border)' }}>
                <div style={{
                  width: 100, fontSize: '0.72rem', fontWeight: 600,
                  textTransform: 'uppercase', color: 'var(--muted)', flexShrink: 0
                }}>{l}</div>
                <div style={{ fontSize: '0.85rem', fontWeight: 500 }}>{v}</div>
              </div>
            ))}
            <div style={{ marginTop: 18 }}>
              <label style={{
                display: 'block', fontSize: '0.72rem', fontWeight: 600,
                textTransform: 'uppercase', color: 'var(--muted)', marginBottom: 8
              }}>Update Status</label>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {['Pending', 'In Discussion', 'Confirmed', 'Cancelled'].map(s => (
                  <button key={s} onClick={() => updateStatus(selected.id, s)}
                    style={{
                      background: selected.status === s ? 'var(--saffron)' : '#fff',
                      color: selected.status === s ? '#fff' : 'var(--muted)',
                      border: `1px solid ${selected.status === s ? 'var(--saffron)' : 'var(--border)'}`,
                      padding: '6px 12px', borderRadius: 4, fontSize: '0.76rem', fontWeight: 600, cursor: 'pointer'
                    }}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog open={!!delId} onClose={() => setDelId(null)} onConfirm={() => del(delId)}
        title="Delete Enquiry" message="This enquiry will be permanently deleted." />
    </div>
  );
}

/* ═══════════════════════════════════════════════
   SETTINGS
═══════════════════════════════════════════════ */
export function AdminSettings() {
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const setS = (k, v) => setSettings(s => ({ ...s, [k]: v }));

  useEffect(() => {
    settingsAPI.getAll()
      .then(r => setSettings(r.data))
      .catch(() => toast.error('Failed to load'))
      .finally(() => setLoading(false));
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      const res = await settingsAPI.updateAll(settings);

      setSettings(res.data); // ✅ update form values
      window.location.reload(); // ✅ FORCE UI REFRESH (simple fix)

      toast.success('Settings saved!');
    } catch {
      toast.error('Failed to save');
    } finally {
      setSaving(false);
    }
  };;
  if (loading) return <LoadingScreen />;

  return (
    <div style={{ maxWidth: 600 }}>
      <PageHeader title="Settings" subtitle="Business information and configuration" />
      <div style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 8, padding: 28 }}>
        <Field label="Business Name">
          <Input value={settings.business_name || ''} onChange={e => setS('business_name', e.target.value)} />
        </Field>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          <Field label="Contact Email">
            <Input type="email" value={settings.contact_email || ''} onChange={e => setS('contact_email', e.target.value)} />
          </Field>
          <Field label="Phone">
            <Input value={settings.contact_phone || ''} onChange={e => setS('contact_phone', e.target.value)} />
          </Field>
        </div>
        <Field label="Address">
          <Textarea value={settings.address || ''} onChange={e => setS('address', e.target.value)} rows={2} />
        </Field>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          <Field label="Currency">
            <Select value={settings.currency || 'USD'} onChange={e => setS('currency', e.target.value)}>
              {['USD', 'INR', 'GBP', 'AUD', 'CAD', 'EUR'].map(c => <option key={c}>{c}</option>)}
            </Select>
          </Field>
          <Field label="Min. Guests">
            <Input type="number" value={settings.min_guests || ''} onChange={e => setS('min_guests', e.target.value)} />
          </Field>
        </div>
        <Field label="Hero Title">
          <Input value={settings.hero_title || ''} onChange={e => setS('hero_title', e.target.value)} />
        </Field>
        <Field label="Hero Subtitle">
          <Textarea value={settings.hero_subtitle || ''} onChange={e => setS('hero_subtitle', e.target.value)} rows={2} />
        </Field>
        <Btn onClick={save} loading={saving}>Save Settings</Btn>
      </div>
    </div>
  );
}
