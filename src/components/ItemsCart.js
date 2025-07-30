import React from "react";

const CartItem = ({ item, onIncrease, onDecrease, onRemove }) => {
    if (!item) return null;
    
  return (
    <div className="card mb-3 shadow-sm">
      <div className="row g-0 align-items-center">
        <div className="col-md-2">
          <img
            loading="lazy"
            src={item.image}
            className="img-fluid rounded-start"
            alt={item.title}
          />
        </div>
        <div className="col-md-7">
          <div className="card-body">
            <h5 className="card-title">{item.title}</h5>
            <p className="card-text">
              قیمت واحد: {item.price.toLocaleString()} تومان
            </p>
            <div className="d-flex align-items-center gap-2">
              <button
                className="btn btn-sm btn-outline-secondary"
                onClick={() => onDecrease(item.id)}
              >
                -
              </button>
              <span>{item.quantity}</span>
              <button
                className="btn btn-sm btn-outline-secondary"
                onClick={() => onIncrease(item.id)}
              >
                +
              </button>
            </div>
          </div>
        </div>
        <div className="col-md-3 text-end pe-4">
          <p className="mt-3">
            جمع: {(item.price * item.quantity).toLocaleString()} تومان
          </p>
          <button
            className="btn btn-danger btn-sm"
            onClick={() => onRemove(item.id)}
          >
            حذف
          </button>
        </div>
      </div>
    </div>
  );
}

export default CartItem;
