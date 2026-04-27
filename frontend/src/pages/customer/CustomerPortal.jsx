// src/pages/customer/CustomerPortal.jsx
import { useNavigate } from 'react-router-dom';
import React, { useState, useEffect, useCallback } from 'react';
import { menuAPI, packagesAPI, enquiriesAPI, settingsAPI, categoriesAPI } from '../../utils/api';
import toast from 'react-hot-toast';
import { Btn, Badge, LoadingScreen } from '../../components/shared/UI';
import { paymentAPI } from '../../utils/api';
import PackageCard from '../../components/PackageCard';
import EnquiryModal from '../../components/EnquiryModal';
export default function CustomerPortal() {
  const [menuItems, setMenuItems] = useState([]);
  const [packages, setPackages] = useState([]);
  const [categories, setCategories] = useState([]);
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState([]);
  const [guests, setGuests] = useState(1);
  const [activeTab, setActiveTab] = useState('');
  const [showCart, setShowCart] = useState(false);
  const [showEnquiry, setShowEnquiry] = useState(false);
  const [selectedPkg, setSelectedPkg] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const customer = JSON.parse(localStorage.getItem('customer'));

  useEffect(() => {
    Promise.all([menuAPI.getAll(), packagesAPI.getAll(), categoriesAPI.getAll(), settingsAPI.getAll()])
      .then(([m, p, c, s]) => {
        setMenuItems(m.data); setPackages(p.data);
        setCategories(c.data); setSettings(s.data);
        if (c.data.length) setActiveTab(c.data[0].name);
      })
      .catch(() => toast.error('Failed to load content'))
      .finally(() => setLoading(false));
  }, []);

  const requireLogin = () => {
    if (!localStorage.getItem('customer')) {
      toast.error('Please login to continue');
      localStorage.setItem('redirect_after_login', window.location.pathname);
      navigate('/customer/auth');
      return false;
    }
    return true;
  };
  const handleSelectPackage = (pkg) => {
    setSelectedPkg(pkg);

    // reset cart but keep items empty
    setCart([]);

    document.getElementById('menu')?.scrollIntoView({
      behavior: 'smooth'
    });
  };
  const addToCart = useCallback((item) => {
    if (!requireLogin()) return;

    setCart(prev => {
      const exists = prev.find(x => x.id === item.id);

      // ❌ ignore package
      if (item.type === 'package') return prev;

      // ✅ toggle selection
      if (exists) {
        return prev.filter(x => x.id !== item.id);
      } else {
        return [...prev, { ...item }];
      }
    });

  }, []);
  const removeFromCart = useCallback((id) => setCart(c => c.filter(x => x.id !== id)),
    []);
  const handlePayment = async () => {
  if (!selectedPkg) {
    alert("Please select a package");
    return;
  }

  try {
    const res = await paymentAPI.createSession({
      items: [
        {
          name: selectedPkg.name,
          price: Number(selectedPkg.price),
          quantity: guests
        }
      ]
    });

    window.location.href = res.data.url;

  } catch (err) {
    console.error(err);
    alert("Payment failed");
  }
};
  const totalItems = cart.length;
  const filteredItems = menuItems.filter(i => i.category_name === activeTab);

  if (loading) return <LoadingScreen message="Loading menu…" />;

  return (
    <div className="page-shell" style={{ minHeight: '100vh' }}>

      {/* ── NAV ── */}
      <nav className="customer-nav" style={{
        position: 'sticky', top: 0, zIndex: 100,
        background: 'rgba(10,18,36,0.97)', backdropFilter: 'blur(16px)',
        borderBottom: '1px solid rgba(56,189,248,0.12)',
        height: 'var(--nav-h)', display: 'flex', alignItems: 'center',
        padding: '0 var(--page-px)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', maxWidth: 1200, margin: '0 auto' }}>

          {/* Brand */}
          <div style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.4rem', fontWeight: 700, color: 'var(--gold)', letterSpacing: '-0.01em', flexShrink: 0 }}>
            {settings.business_name || 'Spice Route'}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            {/* Desktop links */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }} className="hide-md">
              {['menu', 'packages'].map(id => (
                <a key={id} href={`#${id}`} style={{
                  color: 'rgba(255,255,255,0.6)', fontSize: '0.78rem', letterSpacing: '0.1em',
                  textTransform: 'uppercase', fontWeight: 500, padding: '6px 12px', borderRadius: 6,
                  transition: 'all 0.15s',
                }}
                  onMouseEnter={e => { e.currentTarget.style.color = '#fff'; e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; }}
                  onMouseLeave={e => { e.currentTarget.style.color = 'rgba(255,255,255,0.6)'; e.currentTarget.style.background = 'transparent'; }}>
                  {id}
                </a>
              ))}
            </div>
          </div>

          {/* Right actions */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {/* Cart */}
            <button onClick={() => setShowCart(true)} style={{
              background: 'rgba(14,165,233,0.1)', border: '1px solid rgba(14,165,233,0.25)',
              color: 'var(--primary)', borderRadius: 8, padding: '8px 14px',
              fontSize: '0.8rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6,
              transition: 'all 0.15s', cursor: 'pointer',
            }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(14,165,233,0.18)'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'rgba(14,165,233,0.1)'; }}>
              🛒
              {totalItems > 0 && (
                <span style={{
                  background: 'var(--primary)', color: '#fff', borderRadius: '50%',
                  width: 18, height: 18, fontSize: '0.65rem', fontWeight: 700,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>{totalItems}</span>
              )}
            </button>

            {/* Auth */}
            {customer ? (
              <div style={{
                display: 'flex', alignItems: 'center', gap: 8, padding: '6px 12px',
                borderRadius: 8, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
              }}>
                <div style={{
                  width: 26, height: 26, borderRadius: '50%', background: 'var(--primary)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '0.65rem', fontWeight: 700, color: '#fff', flexShrink: 0,
                }}>
                  {customer.name?.slice(0, 1).toUpperCase()}
                </div>
                <span style={{ color: '#fff', fontSize: '0.8rem', fontWeight: 500 }} className="hide-sm">
                  {customer.name}
                </span>
                <button onClick={() => { localStorage.removeItem('customer'); localStorage.removeItem('catering_token'); window.location.reload(); }}
                  style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.4)', cursor: 'pointer', fontSize: '0.75rem', transition: '0.15s' }}
                  onMouseEnter={e => e.target.style.color = '#f87171'}
                  onMouseLeave={e => e.target.style.color = 'rgba(255,255,255,0.4)'}>
                  Logout
                </button>
              </div>
            ) : (
              <button onClick={() => navigate('/customer/auth')} style={{
                background: 'var(--primary)', border: 'none', color: '#fff',
                borderRadius: 8, padding: '8px 18px', fontSize: '0.8rem', fontWeight: 600,
                cursor: 'pointer', boxShadow: '0 4px 14px rgba(14,165,233,0.3)', transition: 'all 0.2s',
              }}
                onMouseEnter={e => { e.currentTarget.style.background = 'var(--primary-dk)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'var(--primary)'; e.currentTarget.style.transform = ''; }}>
                Login
              </button>
            )}

            {/* Mobile hamburger */}
            <button className="show-md" onClick={() => setMobileMenuOpen(o => !o)} style={{
              background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
              color: 'rgba(255,255,255,0.7)', borderRadius: 8, width: 36, height: 36,
              display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', fontSize: '1rem',
            }}>☰</button>
          </div>
        </div>
      </nav>

      {/* Mobile nav dropdown */}
      {mobileMenuOpen && (
        <div style={{
          position: 'fixed', top: 'var(--nav-h)', left: 0, right: 0, zIndex: 99,
          background: 'rgba(10,18,36,0.98)', borderBottom: '1px solid rgba(255,255,255,0.08)',
          padding: '12px var(--page-px)', display: 'flex', flexDirection: 'column', gap: 4,
          animation: 'fadeIn 0.2s ease',
        }}>
          {['menu', 'packages'].map(id => (
            <a key={id} href={`#${id}`} onClick={() => setMobileMenuOpen(false)} style={{
              color: 'rgba(255,255,255,0.7)', fontSize: '0.85rem', fontWeight: 500,
              padding: '10px 12px', borderRadius: 6, textTransform: 'capitalize',
            }}>{id}</a>
          ))}
        </div>
      )}

      {/* ── HERO ── */}
      <div className="hero-banner" style={{ position: 'relative', minHeight: 'clamp(360px,55vh,520px)' }}>
        <div style={{
          position: 'absolute', inset: 0,
          background: 'url(https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=1400&q=80) center/cover no-repeat',
          backgroundSize: 'cover',
        }} />
        <div style={{ position: 'relative', zIndex: 2, padding: 'clamp(24px,5vw,64px)', paddingBottom: 'clamp(40px,6vw,72px)', maxWidth: 680, animation: 'fadeUp 0.8s ease' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            background: 'rgba(56,189,248,0.12)', border: '1px solid rgba(56,189,248,0.2)',
            borderRadius: 20, padding: '5px 14px', marginBottom: 20,
          }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#38BDF8', display: 'inline-block' }} />
            <span style={{ fontSize: '0.68rem', color: '#38BDF8', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase' }}>
              Authentic Indian Catering
            </span>
          </div>
          <h1 style={{
            fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(2rem,5vw,3.6rem)',
            fontWeight: 300, color: '#fff', lineHeight: 1.1, marginBottom: 16,
          }}>
            {settings.hero_title || 'Feasts Crafted With Soul & Spice'}
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: 'clamp(0.85rem,2vw,0.95rem)', lineHeight: 1.75, maxWidth: 420, marginBottom: 28 }}>
            {settings.hero_subtitle || 'Browse our full menu and request a custom catering quote.'}
          </p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <Btn variant="primary" size="lg" onClick={() => { if (!requireLogin()) return; setShowEnquiry(true); }}>
              Request a Quote
            </Btn>
            <a href="#menu" style={{
              display: 'inline-flex', alignItems: 'center', gap: 6, height: 48, padding: '0 24px',
              border: '1.5px solid rgba(255,255,255,0.25)', borderRadius: 6, color: 'rgba(255,255,255,0.8)',
              fontSize: '0.9rem', fontWeight: 500, transition: 'all 0.2s',
            }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.6)'; e.currentTarget.style.color = '#fff'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.25)'; e.currentTarget.style.color = 'rgba(255,255,255,0.8)'; }}>
              View Menu ↓
            </a>
          </div>
        </div>
      </div>

      {/* ── MENU SECTION ── */}
      <section id="menu" style={{ background: '#0B1628', padding: 'clamp(48px,7vw,88px) 0' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 var(--page-px)' }}>
          <div style={{ textAlign: 'center', marginBottom: 40 }}>
            <div style={{ fontSize: '0.68rem', letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--primary)', fontWeight: 600, marginBottom: 10 }}>
              Our Offerings
            </div>
            <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(1.8rem,4vw,2.6rem)', fontWeight: 400, color: '#fff', marginBottom: 8 }}>
              Curated Menu
            </h2>
            <p style={{ color: 'rgba(255,255,255,0.38)', fontSize: '0.875rem', maxWidth: 380, margin: '0 auto' }}>
              Fresh-prepared with authentic spices. Prices per serving unit.
            </p>
          </div>

          {/* Category tabs */}
          <div style={{ display: 'flex', overflowX: 'auto', borderBottom: '1px solid rgba(255,255,255,0.07)', marginBottom: 36, scrollbarWidth: 'none', gap: 4 }}>
            {categories.map(c => (
              <button key={c.id} onClick={() => setActiveTab(c.name)} style={{
                background: 'none', border: 'none',
                borderBottom: `2px solid ${activeTab === c.name ? 'var(--primary)' : 'transparent'}`,
                color: activeTab === c.name ? 'var(--primary)' : 'rgba(255,255,255,0.38)',
                padding: '10px 16px', fontSize: '0.74rem', letterSpacing: '0.09em',
                textTransform: 'uppercase', fontWeight: 600, whiteSpace: 'nowrap',
                marginBottom: -1, cursor: 'pointer', transition: 'all 0.15s', flexShrink: 0,
              }}>
                {c.name}
              </button>
            ))}
          </div>

          {/* Menu grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%,300px),1fr))', gap: 1, border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, overflow: 'hidden' }}>
            {filteredItems.length === 0 && (
              <div style={{ color: 'rgba(255,255,255,0.3)', padding: '48px 32px', textAlign: 'center', gridColumn: '1/-1', background: 'rgba(255,255,255,0.02)' }}>
                No items in this category.
              </div>
            )}
            {filteredItems.map(item => (
              <MenuCard
                key={item.id}
                item={item}
                cart={cart}
                onAdd={addToCart}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ── PACKAGES SECTION ── */}
      <section id="packages" style={{ background: '#fff', padding: 'clamp(48px,7vw,88px) var(--page-px)' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 52 }}>
            <div style={{ fontSize: '0.68rem', letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--primary)', fontWeight: 600, marginBottom: 10 }}>
              Choose Your Plan
            </div>
            <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(1.8rem,4vw,2.6rem)', fontWeight: 400, color: 'var(--dark)', marginBottom: 8 }}>
              Catering Packages
            </h2>
            <p style={{ color: 'var(--muted)', fontSize: '0.875rem', maxWidth: 380, margin: '0 auto' }}>
              Transparent pricing. All packages include setup and serving staff.
            </p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%,260px),1fr))', gap: 24 }}>
            {packages.map(pkg => (
              <PackageCard key={pkg.id} pkg={pkg} onSelect={handleSelectPackage} />
            ))}
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{ background: '#060D1A', padding: 'clamp(36px,5vw,56px) var(--page-px) 28px', color: 'rgba(255,255,255,0.38)' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 32, marginBottom: 36 }}>
            <div>
              <div style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.3rem', fontWeight: 700, color: 'var(--gold)', marginBottom: 10 }}>
                {settings.business_name || 'Spice Route'}
              </div>
              <p style={{ fontSize: '0.82rem', lineHeight: 1.7, maxWidth: 260 }}>
                Authentic catering crafted with passion and tradition.
              </p>
            </div>
            <div style={{ fontSize: '0.83rem', lineHeight: 2.2 }}>
              <div>📞 {settings.contact_phone || '+1 555 234 5678'}</div>
              <div>✉️ {settings.contact_email || 'hello@spiceroute.com'}</div>
              <div>📍 {settings.address || '123 Curry Lane'}</div>
            </div>
          </div>
          <div style={{ borderTop: '1px solid rgba(255,255,255,0.07)', paddingTop: 20, fontSize: '0.75rem', textAlign: 'center' }}>
            © {new Date().getFullYear()} {settings.business_name || 'Spice Route Catering'}. All rights reserved.
          </div>
        </div>
      </footer>

      {showCart && (
        <CartDrawer
          cart={cart}
          selectedPkg={selectedPkg}
          guests={guests}
          setGuests={setGuests} 
          onClose={() => setShowCart(false)}
          onRemove={removeFromCart}
          handlePayment={handlePayment}
        />
      )}
      {showEnquiry && (
        <EnquiryModal packages={packages} selectedPkg={selectedPkg} cart={cart}
          onClose={() => { setShowEnquiry(false); setSelectedPkg(null); }} />
      )}
    </div>
  );
}

/* ── MENU CARD ── */

function MenuCard({ item, cart, onAdd }) {
  const selected = cart.some(x => x.id === item.id);

  return (
    <div
      onClick={() => onAdd({ ...item, action: 'toggle' })}
      style={{
        background: selected ? 'rgba(14,165,233,0.15)' : 'rgba(255,255,255,0.025)',
        border: selected ? '1px solid #0ea5e9' : '1px solid rgba(255,255,255,0.06)',
        padding: '18px',
        display: 'flex',
        gap: 14,
        cursor: 'pointer',
        transition: '0.2s'
      }}
    >
      {/* ✅ IMAGE BACK */}
      {item.image_url && (
        <img
          src={item.image_url}
          alt={item.name}
          style={{
            width: 70,
            height: 70,
            borderRadius: 8,
            objectFit: 'cover'
          }}
        />
      )}

      <div style={{ flex: 1 }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between'
        }}>
          <div style={{ color: '#fff', fontWeight: 600 }}>
            {item.name}
          </div>
          <Badge>{item.badge}</Badge>
        </div>

        <p style={{ color: 'rgba(255,255,255,0.5)' }}>
          {item.description}
        </p>
      </div>
    </div>
  );
}
/* ── CART DRAWER ── */
function CartDrawer({
  cart,
  selectedPkg,
  guests,
  setGuests,
  onClose,
  handlePayment
}) {
  const items = cart;
  const total = selectedPkg ? selectedPkg.price * guests : 0;
  
  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      display: 'flex',
      zIndex: 200,
      fontFamily: 'Inter, sans-serif'
    }}>

      {/* Overlay */}
      <div
        onClick={onClose}
        style={{
          flex: 1,
          background: 'rgba(0,0,0,0.6)',
          backdropFilter: 'blur(4px)'
        }}
      />

      {/* Drawer */}
      <div style={{
        width: 380,
        background: '#ffffff',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '-10px 0 30px rgba(0,0,0,0.15)',
        borderTopLeftRadius: 16,
        borderBottomLeftRadius: 16,
        overflow: 'hidden'
      }}>

        {/* HEADER */}
        <div style={{
          padding: '20px 24px',
          borderBottom: '1px solid #eee',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <h2 style={{ margin: 0, fontSize: '1.3rem' }}>Your Order</h2>
          <button onClick={onClose} style={{
            border: 'none',
            background: 'transparent',
            fontSize: '1.2rem',
            cursor: 'pointer'
          }}>✕</button>
        </div>

        {/* BODY */}
        <div style={{
          flex: 1,
          overflowY: 'auto',
          padding: '20px 24px'
        }}>

          {/* PACKAGE */}
          {selectedPkg && (
            <div style={{
              marginBottom: 24,
              padding: 16,
              borderRadius: 12,
              background: '#f9fafb',
              border: '1px solid #eee'
            }}>
              <h3 style={{ marginBottom: 10 }}>{selectedPkg.name}</h3>

              {/* Guests Control */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}>
                <span style={{ color: '#555' }}>Guests</span>

                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10
                }}>
                  <button
                    onClick={() => setGuests(g => Math.max(1, g - 1))}
                    style={btnStyle}
                  >−</button>

                  <span style={{ minWidth: 20, textAlign: 'center' }}>
                    {guests}
                  </span>

                  <button
                    onClick={() => setGuests(g => g + 1)}
                    style={btnStyle}
                  >+</button>
                </div>
              </div>
            </div>
          )}

          {/* ITEMS */}
          <h4 style={{ marginBottom: 10 }}>Selected Items</h4>

          {items.length === 0 ? (
            <p style={{ color: '#888' }}>No items selected</p>
          ) : (
            items.map(i => (
              <div key={i.id} style={{
                padding: '10px 12px',
                borderRadius: 8,
                background: '#f3f4f6',
                marginBottom: 8,
                fontSize: '0.95rem'
              }}>
                {i.name}
              </div>
            ))
          )}
        </div>

        {/* FOOTER */}
        {selectedPkg && (
          <div style={{
            padding: 20,
            borderTop: '1px solid #eee',
            background: '#fff'
          }}>
            {/* Total */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginBottom: 12,
              fontWeight: 600,
              fontSize: '1rem'
            }}>
              <span>Total</span>
              <span>$ {total.toLocaleString()}</span>
            </div>

            {/* CTA */}
            <button
              onClick={handlePayment}
              style={{
                width: '100%',
                padding: 14,
                background: 'linear-gradient(135deg, #0ea5e9, #2563eb)',
                color: '#fff',
                border: 'none',
                borderRadius: 10,
                fontWeight: 600,
                fontSize: '1rem',
                cursor: 'pointer',
                transition: '0.2s'
              }}
              onMouseOver={e => e.target.style.opacity = 0.9}
              onMouseOut={e => e.target.style.opacity = 1}
            >
              Proceed to Payment →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// Small reusable button style
const btnStyle = {
  width: 32,
  height: 32,
  borderRadius: 8,
  border: '1px solid #ddd',
  background: '#fff',
  cursor: 'pointer',
  fontSize: '1.1rem'
};