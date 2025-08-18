// "use client";

// import React, { useEffect, useState } from "react";
// import axios from "axios";
// import { useUser } from "@/context/UserContext";
// import { Alert } from "@/utils/alerts";
// import { useLoading } from "@/context/LoadingContext";


// const ALIAS_API = "https://api.braintest.ir/v1/auth/alias/";

// const AliasesManager = () => {
//   const { user } = useUser();
//   const [aliases, setAliases] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [newMobile, setNewMobile] = useState("");
//   const [isSubmitting, setIsSubmitting] = useState(false);
  
//   const { hideLoader } = useLoading();

//   useEffect(() => {
//     hideLoader();  // مخفی کردن لودینگ
//   }, []);

//   // فرضیه: user.isAdmin پرچم ادمین است؛ اگر نداری باید با user.id مقایسه کنی
//   const isAdmin = user?.isAdmin === true;

//   useEffect(() => {
//     if (!user || !isAdmin) {
//       setLoading(false);
//       return;
//     }

//     const fetchAliases = async () => {
//       try {
//         const token = localStorage.getItem("loginToken");
//         const res = await axios.get(ALIAS_API, {
//           headers: { Authorization: `Bearer ${token}` },
//         });
//         setAliases(res.data.aliases || []);
//       } catch (error) {
//         Alert("خطا", "خطا در دریافت شماره‌های جانبی", "error");
//         console.error(error);
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchAliases();
//   }, [user, isAdmin]);

//   const handleAddAlias = async () => {
//     if (!newMobile.match(/^09\d{9}$/)) {
//       Alert("خطا", "شماره موبایل وارد شده معتبر نیست.", "error");
//       return;
//     }
//     setIsSubmitting(true);
//     try {
//       const token = localStorage.getItem("loginToken");
//       const res = await axios.post(
//         ALIAS_API,
//         { mobile: newMobile },
//         { headers: { Authorization: `Bearer ${token}` } }
//       );
//       if (res.status === 200 || res.status === 201) {
//         setAliases((prev) => [...prev, res.data.alias]);
//         setNewMobile("");
//         Alert("موفق", "شماره جانبی با موفقیت اضافه شد.", "success");
//       } else {
//         Alert("خطا", res.data.message || "خطا در اضافه کردن شماره", "error");
//       }
//     } catch (error) {
//       Alert("خطا", error?.response?.data?.message || "خطا در اضافه کردن شماره", "error");
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   const handleDeleteAlias = async (id) => {
//     if (!confirm("آیا از حذف این شماره مطمئن هستید؟")) return;

//     try {
//       const token = localStorage.getItem("loginToken");
//       const res = await axios.delete(ALIAS_API + id, {
//         headers: { Authorization: `Bearer ${token}` },
//       });
//       if (res.status === 200 || res.status === 204) {
//         setAliases((prev) => prev.filter((a) => a.id !== id));
//         Alert("موفق", "شماره جانبی حذف شد.", "success");
//       } else {
//         Alert("خطا", res.data.message || "خطا در حذف شماره", "error");
//       }
//     } catch (error) {
//       Alert("خطا", error?.response?.data?.message || "خطا در حذف شماره", "error");
//     }
//   };

//   if (!user) return <p>لطفاً وارد شوید.</p>;
//   if (!isAdmin) return <p>شما دسترسی به این بخش ندارید.</p>;
//   if (loading) return <p>در حال بارگذاری...</p>;

//   return (
//     <div className="container p-3">
//       <h3>مدیریت شماره‌های جانبی (همکاران من)</h3>

//       <div className="mb-3 d-flex gap-2">
//         <input
//           type="text"
//           className="form-control"
//           placeholder="شماره موبایل جدید (مثلاً 09123456789)"
//           value={newMobile}
//           onChange={(e) => setNewMobile(e.target.value)}
//           disabled={isSubmitting}
//         />
//         <button
//           className="btn btn-primary"
//           onClick={handleAddAlias}
//           disabled={isSubmitting}
//         >
//           {isSubmitting ? "در حال اضافه کردن..." : "اضافه کردن"}
//         </button>
//       </div>

//       <ul className="list-group">
//         {aliases.length === 0 && <li className="list-group-item">شماره جانبی وجود ندارد.</li>}
//         {aliases.map((alias) => (
//           <li
//             className="list-group-item d-flex justify-content-between align-items-center"
//             key={alias.id}
//           >
//             {alias.mobile}
//             <button
//               className="btn btn-sm btn-danger"
//               onClick={() => handleDeleteAlias(alias.id)}
//             >
//               حذف
//             </button>
//           </li>
//         ))}
//       </ul>
//     </div>
//   );
// };

// export default AliasesManager;
