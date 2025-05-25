import React from "react";

const DropdownCart = ({ cartItems }) => (
  <div
    className="dropdown-box bg-white shadow rounded p-2 position-absolute"
    style={{
      top: "50px",
      left: 0,
      minWidth: "220px",
      zIndex: 1000,
    }}
  >
    {cartItems.length === 0 ? (
      <p className="text-muted px-2">سبد خرید شما خالی است.</p>
    ) : (
      <>
        <ul className="list-group list-group-flush">
          {cartItems.map((item, index) => (
            <li
              key={index}
              className="list-group-item d-flex justify-content-between align-items-center px-2"
            >
              <span>{item.name}</span>
              <span className="badge bg-primary rounded-pill">
                {item.count}
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-3 d-grid px-2">
          <button className="btn btn-success btn-sm">تسویه حساب</button>
        </div>
      </>
    )}
  </div>
);

export default DropdownCart;
