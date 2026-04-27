import React from 'react';

function EnquiryModal({ cart, selectedPkg, onClose }) {

  // ✅ Remove package from items list
  const itemsOnly = cart.filter(item => item.type !== "package");

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(0,0,0,0.6)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 300
    }}>
      <div style={{
        background: '#fff',
        padding: 20,
        borderRadius: 10,
        width: '90%',
        maxWidth: 500
      }}>
        <h2>Enquiry Summary</h2>

        {/* ✅ PACKAGE ONLY */}
        {selectedPkg && (
          <p><strong>Package:</strong> {selectedPkg.name}</p>
        )}

        <p><strong>Guests:</strong> {guests}</p>

        <h3>Selected Items</h3>
        {cart.filter(x => x.type !== 'package').map(item => (
          <div key={item.id}>
            {item.name} - Qty: {item.qty}
          </div>
        ))}

        <h3>
          Total = {guests} × {selectedPkg?.price}
        </h3>
        {itemsOnly.length === 0 ? (
          <p>No items selected</p>
        ) : (
          itemsOnly.map(item => (
            <div key={item.id} style={{ marginBottom: 6 }}>
              {item.name} — Qty: {item.qty}
            </div>
          ))
        )}

        <button
          onClick={onClose}
          style={{
            marginTop: 20,
            padding: 10,
            width: '100%',
            background: '#0ea5e9',
            color: '#fff',
            border: 'none',
            borderRadius: 6,
            cursor: 'pointer'
          }}
        >
          Close
        </button>
      </div>
    </div>
  );
}

export default EnquiryModal;