import { useEffect, useState } from 'react';
import axios from 'axios';

function App() {
  const [menu, setMenu] = useState([]);
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);

  useEffect(() => {
    axios.get('http://localhost:5000/menu')
      .then(res => setMenu(res.data))
      .catch(err => console.error("Server Backend belum jalan!", err));
  }, []);

  // Fungsi Masuk Keranjang
  const confirmAddToCart = (item, porsi) => {
    // Logika penentuan harga: pakai porsi_tetap jika ada, jika tidak pakai pilihan porsi
    const harga = item.porsi_tetap ? item.porsi_tetap : (porsi === 'Besar' ? item.porsi_besar : item.porsi_normal);
    const cartId = item.porsi_tetap ? `${item.id}-tetap` : `${item.id}-${porsi}`;
    const porsiLabel = item.porsi_tetap ? "Porsi Tetap" : porsi;

    const existingItem = cart.find((c) => c.cartId === cartId);

    if (existingItem) {
      setCart(cart.map((c) => c.cartId === cartId ? { ...c, qty: c.qty + 1 } : c));
    } else {
      setCart([...cart, { ...item, cartId, hargaFix: harga, porsiDipilih: porsiLabel, qty: 1 }]);
    }
    setSelectedItem(null);
  };

  const removeFromCart = (cartId) => {
    const existingItem = cart.find((c) => c.cartId === cartId);
    if (existingItem.qty === 1) {
      setCart(cart.filter((c) => c.cartId !== cartId));
    } else {
      setCart(cart.map((c) => c.cartId === cartId ? { ...c, qty: c.qty - 1 } : c));
    }
  };

  const totalBayar = cart.reduce((sum, item) => sum + (item.hargaFix * item.qty), 0);
  const totalItem = cart.reduce((sum, item) => sum + item.qty, 0);

  return (
    <div style={{ backgroundColor: '#121212', color: 'white', minHeight: '100vh', padding: '20px', fontFamily: 'Segoe UI, sans-serif' }}>
      
      {/* --- NAVBAR --- */}
      <nav style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px', padding: '10px 20px', borderBottom: '1px solid #333' }}>
        <h1 style={{ color: '#ffcc00', margin: 0 }}>SWAG CHINESE CUISINE</h1>
        <p style={{ color: '#888' }}>Menu Spesial Agnes Kitchen</p>
        <div onClick={() => setIsCartOpen(true)} style={{ cursor: 'pointer', position: 'relative', backgroundColor: '#333', padding: '10px', borderRadius: '50%' }}>
          🛒 <span style={{ position: 'absolute', top: '-5px', right: '-5px', backgroundColor: '#ff4444', color: 'white', borderRadius: '50%', padding: '2px 8px', fontSize: '0.8rem' }}>{totalItem}</span>
        </div>
      </nav>

      {/* --- DAFTAR MENU --- */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '25px', maxWidth: '1200px', margin: '0 auto' }}>
        {menu.map((item) => (
          <div 
  key={item.id}
  onMouseOver={(e) => {
    e.currentTarget.style.transform = 'scale(1.03)';
    e.currentTarget.style.borderColor = '#ffcc00';
  }}
  onMouseOut={(e) => {
    e.currentTarget.style.transform = 'scale(1)';
    e.currentTarget.style.borderColor = '#333';
  }}

  style={{ border: '1px solid #333', borderRadius: '15px', backgroundColor: '#1e1e1e', overflow: 'hidden', boxShadow: '0 4px 15px rgba(0,0,0,0.5)', transition: '0.3s', cursor: 'pointer' }}>
            <img src={item.gambar} alt={item.nama} style={{ width: '100%', height: '180px', objectFit: 'cover' }} />
            <div style={{ padding: '20px' }}>
              <span style={{ fontSize: '0.7rem', color: '#ffcc00', fontWeight: 'bold' }}>{item.kategori}</span>
              <h3 style={{ margin: '10px 0' }}>{item.nama}</h3>
              <p style={{ color: '#00ff88' }}>
                {item.porsi_tetap ? `Rp ${item.porsi_tetap.toLocaleString('id-ID')}` : `Mulai Rp ${item.porsi_normal.toLocaleString('id-ID')}`}
              </p>
              <button 
                onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#e6b800'}
                onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#ffcc00'}
                onClick={() => item.porsi_tetap ? confirmAddToCart(item, 'Tetap') : setSelectedItem(item)} 
                style={{ width: '100%', marginTop: '20px', padding: '12px', backgroundColor: '#ffcc00' }}>
                ORDER NOW
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* --- POP-UP PILIH PORSI --- */}
      {selectedItem && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.9)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 2000 }}>
          <div style={{ backgroundColor: '#1e1e1e', padding: '30px', borderRadius: '15px', textAlign: 'center', border: '2px solid #ffcc00', minWidth: '320px' }}>
            <h3 style={{ margin: 0 }}>Pilih Porsi</h3>
            <h2 style={{ color: '#ffcc00', marginTop: '5px' }}>{selectedItem.nama}</h2>
            <div style={{ display: 'flex', gap: '15px', marginTop: '20px' }}>
              <button onClick={() => confirmAddToCart(selectedItem, 'Normal')} style={{ flex: 1, padding: '15px', borderRadius: '10px', cursor: 'pointer', border: '1px solid #ffcc00', background: 'none', color: 'white' }}>
                Normal<br/><b>Rp {selectedItem.porsi_normal?.toLocaleString('id-ID')}</b>
              </button>
              <button onClick={() => confirmAddToCart(selectedItem, 'Besar')} style={{ flex: 1, padding: '15px', borderRadius: '10px', cursor: 'pointer', backgroundColor: '#ffcc00', border: 'none', fontWeight: 'bold' }}>
                Besar<br/><b>Rp {selectedItem.porsi_besar?.toLocaleString('id-ID')}</b>
              </button>
            </div>
            <p onClick={() => setSelectedItem(null)} style={{ marginTop: '20px', cursor: 'pointer', color: '#888' }}>Batal</p>
          </div>
        </div>
      )}

      {/* --- MODAL KERANJANG --- */}
      {isCartOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.8)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <div style={{ backgroundColor: '#fff', color: '#333', width: '95%', maxWidth: '450px', borderRadius: '15px', padding: '20px', position: 'relative' }}>
            <button onClick={() => setIsCartOpen(false)} style={{ position: 'absolute', top: '15px', right: '15px', border: 'none', background: 'none', fontSize: '1.2rem', cursor: 'pointer' }}>✕</button>
            <h2 style={{ textAlign: 'center', borderBottom: '2px dashed #333', paddingBottom: '10px' }}>STRUK BELANJA</h2>
            <div style={{ margin: '15px 0', maxHeight: '300px', overflowY: 'auto' }}>
              {cart.length === 0 ? <p style={{ textAlign: 'center', color: '#999' }}>Keranjang kosong</p> : 
                cart.map((val) => (
                  <div key={val.cartId} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <div style={{ maxWidth: '60%' }}>
                      <h4 style={{ margin: 0 }}>{val.nama}</h4>
                      <small>{val.porsiDipilih !== "Porsi Tetap" && val.porsiDipilih} - Rp {val.hargaFix.toLocaleString('id-ID')}</small>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <button onClick={() => removeFromCart(val.cartId)} style={{ padding: '2px 8px' }}>-</button>
                      <b>{val.qty}</b>
                      <button onClick={() => confirmAddToCart(val, val.porsiDipilih)} style={{ padding: '2px 8px' }}>+</button>
                    </div>
                  </div>
                ))
              }
            </div>
            <div style={{ borderTop: '2px dashed #333', paddingTop: '10px', display: 'flex', justifyContent: 'space-between', fontWeight: 'bold' }}>
              <span>TOTAL:</span>
              <span style={{ color: '#d32f2f' }}>Rp {totalBayar.toLocaleString('id-ID')}</span>
            </div>
            <button onClick={() => { alert('Pesanan diproses!'); setCart([]); setIsCartOpen(false); }} style={{ width: '100%', marginTop: '15px', padding: '12px', backgroundColor: '#333', color: 'white', fontWeight: 'bold', borderRadius: '8px' }}>CHECKOUT</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;