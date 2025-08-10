import React, { useEffect, useState } from 'react';
import { FaPlus, FaMinus, FaShoppingCart } from 'react-icons/fa';
import { useCart } from '@/context/CartContext';
import { useLoading } from '@/context/LoadingContext';
import { useRouter } from 'next/navigation';

export default function CartControls({ item }) {
  const { cartItems, addToCart, removeFromCart, updateQuantity } = useCart();
  const { showLoader, hideLoader } = useLoading();
  const router = useRouter();
  const [quantity, setQuantity] = useState(0);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    const existing = cartItems.find(i => i.id === item.id);
    setQuantity(existing ? existing.quantity : 0);
    if (existing && existing.quantity > 0) setEditing(true);
  }, [cartItems, item.id]);

  const getToken = () => localStorage.getItem('loginToken');

  // Send entire cart and navigate
const sendCartAndNavigate = async () => {
  const token = getToken();
  if (!token) {
    alert('ابتدا وارد شوید.');
    return;
  }
  showLoader('در حال ارسال سبد خرید...');

  try {
    for (const i of cartItems) {
      // اطمینان از وجود handler
      let handler = i.handler;
      let recordId = null;

      if (!handler && i.id?.includes("/")) {
        const parts = i.id.split("/");
        handler = parts[0];
        recordId = parts[1];
      }

      if (!handler) {
        console.error("آیتم بدون handler:", i);
        continue;
      }

      // ساخت data بر اساس نوع آیتم
      const data = {};
      if (i.handler_data?.id || recordId) {
        data.id = i.handler_data?.id || recordId;
      }
      if (i.quantity) {
        data.count = i.quantity;
      }
      if (i.handler_data?.amount || i.amount) {
        data.amount = i.handler_data?.amount || i.amount || parseInt(recordId, 10);
      }

      const payload = JSON.stringify({
        handler_id: handler,
        data
      });

      console.log("Sending payload:", payload);

      let res;
      try {
        res = await fetch("https://api.braintest.ir/v1/pay/cart/", {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: payload,
        });
      } catch (networkErr) {
        console.error('Network error:', networkErr);
        alert('ارتباط با سرور برقرار نشد.');
        hideLoader();
        return;
      }

      if (!res.ok) {
        const text = await res.text();
        console.error(`Server error ${res.status}:`, text);
        let msg = 'خطا در ارسال آیتم';
        try {
          const json = JSON.parse(text);
          msg = json.devMessages?.[0] || msg;
        } catch {}
        alert(msg);
        hideLoader();
        return;
      }
    }
    router.push('/cart');
  } catch (err) {
    console.error('Unexpected error:', err);
    alert('خطای غیرمنتظره رخ داد');
  } finally {
    hideLoader();
  }
};


  const increment = () => {
    const next = quantity + 1;
    setQuantity(next);
    updateQuantity(item.id, next);
  };

  const decrement = () => {
    const next = Math.max(0, quantity - 1);
    setQuantity(next);
    if (next === 0) {
      removeFromCart(item.id);
      setEditing(false);
    } else updateQuantity(item.id, next);
  };

  const handleChange = (e) => {
    const val = parseInt(e.target.value.replace(/\D/g, ''), 10) || 0;
    setQuantity(val);
    if (val === 0) {
      removeFromCart(item.id);
      setEditing(false);
    } else updateQuantity(item.id, val);
  };

  const handleAdd = () => {
    addToCart(item);
    setQuantity(1);
    setEditing(true);
  };

  return (
<div className="d-flex align-items-center gap-2 justify-content-end w-100">
     

      {!editing ? (
        <button onClick={handleAdd} className="btn btn-sm btn-outline-success">
          افزودن
        </button>
      ) : (
        <div className="d-flex align-items-center gap-1">
          <button onClick={decrement} className="btn btn-sm btn-outline-secondary">
            <FaMinus />
          </button>
          <input
            type="text"
            value={quantity}
            onChange={handleChange}
            className="form-control form-control-sm text-center"
            style={{ width: '50px' }}
          />
          <button onClick={increment} className="btn btn-sm btn-outline-secondary">
            <FaPlus />
          </button>
        </div>
      )}
       <button onClick={sendCartAndNavigate} className="btn btn-primary mb-2">
        <FaShoppingCart size={18} />
      </button>
    </div>
  );
}
