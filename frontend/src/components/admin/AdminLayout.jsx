// src/components/admin/AdminLayout.jsx
import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { settingsAPI } from '../../utils/api';

const NAV = [
  { path: '/admin',            icon: '⊞', label: 'Dashboard'  },
  { path: '/admin/menu',       icon: '◈', label: 'Menu Items' },
  { path: '/admin/categories', icon: '⊟', label: 'Categories' },
  { path: '/admin/packages',   icon: '⊠', label: 'Packages'   },
  { path: '/admin/enquiries',  icon: '◻', label: 'Enquiries'  },
  { path: '/admin/settings',   icon: '⚙', label: 'Settings'   },
];

export default function AdminLayout({ children }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [businessName, setBusinessName] = useState('Admin');
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    settingsAPI.getAll()
      .then(r => { if (r.data.business_name) setBusinessName(r.data.business_name); })
      .catch(() => {});
  }, []);

  useEffect(() => { setMobileOpen(false); }, [location.pathname]);

  const handleLogout = () => { logout(); navigate('/admin/login'); };

  const currentLabel = NAV.find(n =>
    n.path === '/admin' ? location.pathname === '/admin' : location.pathname.startsWith(n.path)
  )?.label || 'Admin';

  const SidebarContent = ({ isMobile }) => (
    <>
      <div style={{
        padding: collapsed && !isMobile ? '18px 14px' : '18px 20px',
        borderBottom: '1px solid rgba(255,255,255,0.07)',
        display: 'flex', alignItems: 'center',
        justifyContent: collapsed && !isMobile ? 'center' : 'space-between',
        minHeight: 64, flexShrink: 0,
      }}>
        {(!collapsed || isMobile) && (
          <div style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.15rem', fontWeight: 700, color: 'var(--gold)', letterSpacing: '-0.01em' }}>
            {businessName}
          </div>
        )}
        {!isMobile && (
          <button onClick={() => setCollapsed(c => !c)} style={{
            background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
            color: 'rgba(255,255,255,0.5)', width: 28, height: 28, borderRadius: 6,
            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '0.7rem', flexShrink: 0, transition: 'all 0.15s',
          }}>
            {collapsed ? '▶' : '◀'}
          </button>
        )}
        {isMobile && (
          <button onClick={() => setMobileOpen(false)} style={{
            background: 'none', border: 'none', color: 'rgba(255,255,255,0.5)',
            fontSize: '1.4rem', cursor: 'pointer', lineHeight: 1,
          }}>×</button>
        )}
      </div>

      <nav style={{ flex: 1, padding: '10px 8px', overflowY: 'auto', overflowX: 'hidden' }}>
        {NAV.map(n => {
          const active = n.path === '/admin'
            ? location.pathname === '/admin'
            : location.pathname.startsWith(n.path);
          return (
            <Link key={n.path} to={n.path} style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: collapsed && !isMobile ? '11px 0' : '10px 12px',
              justifyContent: collapsed && !isMobile ? 'center' : 'flex-start',
              background: active ? 'rgba(14,165,233,0.12)' : 'transparent',
              border: `1px solid ${active ? 'rgba(14,165,233,0.25)' : 'transparent'}`,
              borderRadius: 8, marginBottom: 2,
              color: active ? 'var(--primary)' : 'rgba(255,255,255,0.48)',
              fontSize: '0.82rem', fontWeight: active ? 600 : 400,
              textDecoration: 'none', transition: 'all 0.15s',
            }}
              onMouseEnter={e => { if (!active) { e.currentTarget.style.color = 'rgba(255,255,255,0.85)'; e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; } }}
              onMouseLeave={e => { if (!active) { e.currentTarget.style.color = 'rgba(255,255,255,0.48)'; e.currentTarget.style.background = 'transparent'; } }}>
              <span style={{ fontSize: '0.95rem', flexShrink: 0 }}>{n.icon}</span>
              {(!collapsed || isMobile) && <span>{n.label}</span>}
            </Link>
          );
        })}
      </nav>

      <div style={{ padding: '12px 10px', borderTop: '1px solid rgba(255,255,255,0.07)', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '6px', marginBottom: 8 }}>
          <div style={{
            width: 32, height: 32, borderRadius: '50%', background: 'var(--primary)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
            color: '#fff', fontSize: '0.7rem', fontWeight: 700,
          }}>
            {user?.email?.slice(0, 2).toUpperCase() || 'AD'}
          </div>
          {(!collapsed || isMobile) && (
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: '0.74rem', fontWeight: 600, color: 'rgba(255,255,255,0.8)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user?.email}
              </div>
              <div style={{ fontSize: '0.64rem', color: 'rgba(255,255,255,0.3)', textTransform: 'capitalize' }}>{user?.role}</div>
            </div>
          )}
        </div>
        {(!collapsed || isMobile) && (
          <button onClick={handleLogout} style={{
            display: 'block', width: '100%', background: 'none',
            border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.4)',
            padding: '7px', borderRadius: 6, fontSize: '0.74rem', cursor: 'pointer', transition: 'all 0.15s',
          }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(220,38,38,0.45)'; e.currentTarget.style.color = '#f87171'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'; e.currentTarget.style.color = 'rgba(255,255,255,0.4)'; }}>
            Sign Out
          </button>
        )}
      </div>
    </>
  );

  return (
    <div className="admin-shell" style={{ height: '100vh', background: 'var(--admin-bg)', overflow: 'hidden' }}>

      {/* Desktop Sidebar */}
      <aside className="admin-sidebar hide-md" style={{
        width: collapsed ? 64 : 224, flexShrink: 0,
      }}>
        <SidebarContent isMobile={false} />
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 400, display: 'flex' }}>
          <div onClick={() => setMobileOpen(false)} style={{ flex: 1, background: 'rgba(15,23,42,0.6)', backdropFilter: 'blur(4px)' }} />
          <aside className="admin-sidebar" style={{
            width: 260, position: 'absolute', left: 0, top: 0, bottom: 0,
            animation: 'slideIn 0.3s cubic-bezier(0.16,1,0.3,1)',
            boxShadow: '8px 0 40px rgba(0,0,0,0.3)',
          }}>
            <SidebarContent isMobile={true} />
          </aside>
        </div>
      )}

      {/* Main */}
      <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', minWidth: 0 }}>

        {/* Topbar */}
        <header className="admin-topbar" style={{
          height: 60, justifyContent: 'space-between', flexShrink: 0,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button className="show-md" onClick={() => setMobileOpen(true)} style={{
              background: 'none', border: '1px solid var(--border)', borderRadius: 6,
              width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'var(--muted)', cursor: 'pointer', fontSize: '1rem',
            }}>☰</button>
            <span style={{ fontWeight: 600, color: 'var(--dark)', fontSize: '0.92rem', letterSpacing: '-0.01em' }}>
              {currentLabel}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Link to="/" target="_blank" style={{
              fontSize: '0.75rem', color: 'var(--muted)', border: '1px solid var(--border)',
              padding: '6px 12px', borderRadius: 6, display: 'flex', alignItems: 'center', gap: 4,
              transition: 'all 0.15s',
            }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--primary)'; e.currentTarget.style.color = 'var(--primary)'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--muted)'; }}>
              Portal ↗
            </Link>
            <div style={{
              fontSize: '0.73rem', color: 'var(--muted)', background: 'var(--border-lt)',
              padding: '6px 10px', borderRadius: 6, fontWeight: 500,
            }} className="hide-sm">
              {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="admin-content" style={{ flex: 1, overflowY: 'auto' }}>
          {children}
        </main>
      </div>
    </div>
  );
}
