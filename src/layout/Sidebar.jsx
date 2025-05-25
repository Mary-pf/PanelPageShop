// import React, { useState, useEffect, useRef } from "react";
// import {
//   BsGridFill,
//   BsFileEarmarkText,
//   BsMap,
//   BsBasket,
//   BsRobot,
//   BsFolder2,
//   BsPerson,
//   BsBell,
//   BsCart,
//   BsList,
//   BsWallet2,
//   BsKey,
//   BsStars,
//   BsBoxArrowRight,
// } from "react-icons/bs";
// import { Link } from "react-router-dom";



// const Sidebar = () => {
  
//     const [sidebarOpen, setSidebarOpen] = useState(false);
  
//   const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

//    useEffect(() => {
//       if (window.innerWidth < 768) {
//         setSidebarOpen(false);
//       }
//     }, []);
//     return(
//       <div
//       className={`dashboard-container ${sidebarOpen ? "sidebar-open" : ""}`}
//       dir="rtl"
//     >

//   <div
//     className={`sidebar position-fixed top-0 end-0 h-100 bg-light shadow transition ${
//       sidebarOpen ? "translate-none" : "translate-sidebar"
//     }`}
//   >
//     <div className="d-flex justify-content-between align-items-center px-3 py-2 border-bottom">
//       <div className="logo">
//         <img
//           src="/images/logo (2).png"
//           className="logo-pic"
//           alt="BrainTest Logo"
//         />
//         <h6 className="m-0 logo">BrainTest</h6>
//       </div>
//       <button
//         onClick={toggleSidebar}
//         className="btn-close"
//         aria-label="بستن"
//       ></button>
//     </div>
//     <ul className="nav-links list-unstyled px-3 mt-3">
//       <li className="d-flex align-items-center gap-2 mb-3">
//         <BsGridFill />
//         <Link to="#" className="text-decoration-none text-dark">
//           داشبورد
//         </Link>
//       </li>
//       <li className="d-flex align-items-center gap-2 mb-3">
//         <BsFileEarmarkText />
//         <Link to="#" className="text-decoration-none text-dark">
//           آزمون‌های من
//         </Link>
//       </li>
//       <li className="d-flex align-items-center gap-2 mb-3">
//         <BsMap />
//         <Link to="/roadmaps" className="text-decoration-none text-dark">
//           نقشه‌های شناخت من
//         </Link>
//       </li>
//       <li className="d-flex align-items-center gap-2 mb-3">
//         <BsFolder2 />
//         <Link to="#" className="text-decoration-none text-dark">
//           پرونده‌های من <span className="badge bg-primary ms-1">جدید</span>
//         </Link>
//       </li>
//       <li className="d-flex align-items-center gap-2 mb-3">
//         <BsMap />
//         <Link to="/roadmaps" className="text-decoration-none text-dark">
//           چت هوشمند
//         </Link>
//       </li>
//       <li className="d-flex align-items-center gap-2 mb-3">
//         <BsFolder2 />
//         <Link
//           to="#"
//           className="text-decoration-none text-dark"
//           style={{ fontSize: "12px", fontWeight: "bold" }}
//           >
//           ابزارهای هوش مصنوعی
//           <span className="badge bg-primary ms-1">جدید</span>
//         </Link>
//       </li>

//       <li className="d-flex align-items-center gap-2 mb-3">
//         <BsBasket />
//         <Link to="/shop" className="text-decoration-none text-dark">
//           خرید محصولات
//         </Link>
//       </li>
//       <li className="d-flex align-items-center gap-2 mb-3">
//         <BsFolder2 />
//         <Link to="#" className="text-decoration-none text-dark">
//           اشتراک VIP
//           <span className="badge bg-Secondary ms-1">غیرفعال</span>
//         </Link>
//       </li>
//     </ul>
//   </div>;

// {
//   sidebarOpen && <div className="overlay" onClick={toggleSidebar}></div>
// }
//   </div>
//   )

// }

// export default Sidebar;