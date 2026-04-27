import React from 'react';
import { Btn } from './shared/UI';

const PackageCard = ({ pkg, onSelect }) => {
  const featured = pkg.featured;

  return (
    <div
      style={{
        background: featured ? 'var(--dark)' : '#fff',
        border: `1px solid ${
          featured ? 'rgba(56,189,248,0.25)' : 'var(--border)'
        }`,
        borderTop: `3px solid ${
          pkg.accent_color || 'var(--primary)'
        }`,
        borderRadius: 'var(--radius-md)',
        padding: '28px 24px',
        transition: 'box-shadow 0.25s, transform 0.25s',
        display: 'flex',
        flexDirection: 'column',
        cursor: 'pointer',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.boxShadow = 'var(--shadow-lg)';
        e.currentTarget.style.transform = 'translateY(-4px)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.boxShadow = '';
        e.currentTarget.style.transform = '';
      }}
    >

      {/* Badge */}
      {pkg.badge && (
        <div
          style={{
            display: 'inline-block',
            background: 'var(--primary)',
            color: '#fff',
            fontSize: '0.6rem',
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            fontWeight: 700,
            padding: '3px 10px',
            borderRadius: 4,
            marginBottom: 14,
            alignSelf: 'flex-start',
          }}
        >
          {pkg.badge}
        </div>
      )}

      {/* Name */}
      <div
        style={{
          fontFamily: 'Cormorant Garamond, serif',
          fontSize: '1.45rem',
          fontWeight: 600,
          color: featured ? '#fff' : 'var(--dark)',
          marginBottom: 4,
        }}
      >
        {pkg.name}
      </div>

      {/* Subtitle */}
      <div
        style={{
          fontSize: '0.78rem',
          color: featured
            ? 'rgba(255,255,255,0.4)'
            : 'var(--muted)',
          marginBottom: 18,
        }}
      >
        {pkg.subtitle}
      </div>

      {/* Price */}
      <div
        style={{
          fontFamily: 'Cormorant Garamond, serif',
          fontSize: '2rem',
          fontWeight: 700,
          color: featured ? '#fff' : 'var(--dark)',
          marginBottom: 2,
        }}
      >
        <sup style={{ fontSize: '0.9rem' }}>$</sup>
        {pkg.price}
        <sub
          style={{
            fontFamily: 'Inter, sans-serif',
            fontSize: '0.7rem',
            color: featured
              ? 'rgba(255,255,255,0.35)'
              : 'var(--muted)',
            fontWeight: 400,
          }}
        >
          {' '}
          {pkg.unit}
        </sub>
      </div>

      <div
        style={{
          height: 1,
          background: featured
            ? 'rgba(255,255,255,0.08)'
            : 'var(--border)',
          margin: '16px 0',
        }}
      />

      {/* Inclusions */}
      <ul style={{ listStyle: 'none', marginBottom: 24, flex: 1 }}>
        {(pkg.inclusions || []).map((inc, i) => (
          <li
            key={i}
            style={{
              fontSize: '0.82rem',
              color: featured
                ? 'rgba(255,255,255,0.7)'
                : 'var(--charcoal)',
              padding: '4px 0',
              display: 'flex',
              alignItems: 'flex-start',
              gap: 8,
            }}
          >
            <span
              style={{
                color: 'var(--primary)',
                fontSize: '0.5rem',
                marginTop: 5,
                flexShrink: 0,
              }}
            >
              ●
            </span>
            {inc.description || inc}
          </li>
        ))}
      </ul>

      {/* ✅ FIXED BUTTON */}
      <Btn
        variant={featured ? 'primary' : 'secondary'}
        style={{ width: '100%' }}
        onClick={() => onSelect(pkg)}   // ✅ FIX HERE
      >
        Select Package
      </Btn>
    </div>
  );
};

export default PackageCard;