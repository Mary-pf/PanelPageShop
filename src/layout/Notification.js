import React, {useRef, useState} from "react";
import { BsBell } from "react-icons/bs";


const Notifications = () => {
    const [dropdownNotif, setDropdownNotif] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [cartItems, setCartItems] = useState([]);
      
    const notifRef = useRef(null);
        
    const toggleDropdownNotif = () => {
      setDropdownNotif(!dropdownNotif);
    //   setDropdownUser(false);
    //   setDropdownCart(false);
    };

    const totalQuantity = cartItems.reduce(
      (sum, item) => sum + item.quantity,
      0,
    );


    return (
    <div
      className="notif-icon position-relative"
      style={{ cursor: "pointer" }}
      onClick={toggleDropdownNotif}
      ref={notifRef}
    >
      <BsBell size={20} />
      {totalQuantity > 0 && (
        <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
          {totalQuantity}
        </span>
      )}
      {notifications.length > 0 && (
        <span className="notif-badge">{notifications.length}</span>
      )}

      {dropdownNotif && (
        <div
          className="dropdown-box bg-white shadow rounded p-2 position-absolute"
          style={{
            top: "50px",
            left: 0,
            minWidth: "200px",
            zIndex: 1000,
          }}
        >
          {notifications.length > 0 ? (
            notifications.map((notif, index) => (
              <div key={index} className="dropdown-item">
                {notif.message}
              </div>
            ))
          ) : (
            <div className="dropdown-item text-muted">اعلان جدیدی نیست</div>
          )}
        </div>
      )}
    </div>
  );
};

export default Notifications;
