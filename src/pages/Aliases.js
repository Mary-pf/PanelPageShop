// 'use client';

// import { useUser } from '@/context/UserContext';
// import { useState, useEffect } from 'react';
// import axios from "axios";

// import { Formik, Form, Field, ErrorMessage } from 'formik';
// import * as Yup from 'yup';

// import { Trash, PlusLg } from 'react-bootstrap-icons';

// import { useLoading } from "@/context/LoadingContext";

// const API_BASE = "https://api.braintest.ir/v1";

// const toEnglishDigits = (input) => {
//   if (!input) return input;
//   return input
//     .replace(/[۰-۹]/g, d => String.fromCharCode(d.charCodeAt(0) - 1728))
//     .replace(/[٠-٩]/g, d => String.fromCharCode(d.charCodeAt(0) - 1584));
// };

// const validationSchema = Yup.object({
//   mobile: Yup.string()
//     .required('شماره موبایل الزامی است')
//     .matches(/^09\d{9}$/, 'شماره موبایل باید با 09 شروع شده و 11 رقم باشد'),
// });

// export default function AliasesPage() {
//   const [aliases, setAliases] = useState([]);
//   const userData = useUser();
//   const { user } = userData || {};
//   const [showWelcome, setShowWelcome] = useState(true);

//   // ایمن‌سازی استفاده از hideLoader
//   let hideLoader = () => {};
//   try {
//     const loadingContext = useLoading();
//     hideLoader = loadingContext?.hideLoader || (() => {});
//   } catch {
//     // در صورت عدم دسترسی به کانتکست، خطا را نادیده بگیر
//   }

//   useEffect(() => {
//     if (user?.aliases) {
//       setAliases(user.aliases);
//     }
//   }, [user]);

//   useEffect(() => {
//     hideLoader();
//   }, [hideLoader]);

//   if (!user) return null;

//   const handleAdd = async (values, actions) => {
//     try {
//       const res = await axios.post(`${API_BASE}/auth/alias/`, {
//         mobile: values.mobile,
//       }, {
//         headers: {
//           Authorization: `Bearer ${user.token}`,
//         },
//         timeout: 100000
//       });
//       setAliases([...aliases, res.data.alias]);
//       actions.resetForm();
//     } catch (err) {
//       alert(err.response?.data?.message || "خطا در افزودن شماره");
//     } finally {
//       actions.setSubmitting(false);
//     }
//   };

//   const handleDelete = async (aliasId) => {
//     if (!window.confirm('آیا از حذف این شماره مطمئن هستید؟')) return;

//     try {
//       await axios.delete(`${API_BASE}/auth/alias/${aliasId}/`, {
//         headers: {
//           Authorization: `Bearer ${user.token}`,
//         },
//       });
//       setAliases(aliases.filter(a => a.id !== aliasId));
//     } catch (err) {
//       alert(err.response?.data?.message || "خطا در حذف شماره");
//     }
//   };

//   return (
//     <>
//       {showWelcome && (
//         <div className="welcome-modal-backdrop" onClick={() => setShowWelcome(false)}>
//           <div className="welcome-modal" onClick={e => e.stopPropagation()}>
//             <h4 className="mb-3">خوش آمدید!</h4>
//             <p>به یاد داشته باشید در حال حاضر امکان تعیین دسترسی وجود ندارد و تمام شماره هایی که اضافه می‌کنید به تمامی اطلاعات دسترسی دارندُ حتی به این صفحه!</p>
//             <button
//               className="btn btn-primary mt-3 px-4"
//               onClick={() => setShowWelcome(false)}
//             >
//               تایید
//             </button>
//           </div>
//         </div>
//       )}

//       <div className="page-wrapper d-flex justify-content-center align-items-center">
//         <div className="aliases-box shadow-lg rounded p-4">
//           <h3 className="text-center mb-4 text-primary fw-bold">همکاران من</h3>

//           {aliases.length > 0 ? (
//             <ul className="list-group mb-4">
//               {aliases.map((a) => (
//                 <li
//                   key={a.id}
//                   className="list-group-item d-flex justify-content-between align-items-center"
//                 >
//                   <span className="fw-semibold">{a.mobile || "بدون شماره"}</span>
//                   {a.id !== user.id && (
//                     <button
//                       className="btn btn-sm btn-outline-danger d-flex align-items-center justify-content-center p-1"
//                       onClick={() => handleDelete(a.id)}
//                       title="حذف"
//                       style={{ width: '32px', height: '32px', borderRadius: '6px' }}
//                     >
//                       <Trash size={18} />
//                     </button>
//                   )}
//                 </li>
//               ))}
//             </ul>
//           ) : (
//             <p className="text-center text-muted fs-6">هنوز هیچ همکاری اضافه نشده است.</p>
//           )}

//           <Formik
//             initialValues={{ mobile: '' }}
//             validationSchema={validationSchema}
//             onSubmit={handleAdd}
//           >
//             {({ isSubmitting, touched, errors, setFieldValue, values }) => (
//               <Form className="input-group" dir="rtl" style={{ gap: "0.25rem" }}>
//                 <Field
//                   type="text"
//                   name="mobile"
//                   className={`form-control rounded-start border-primary ${touched.mobile && errors.mobile ? "is-invalid" : ""}`}
//                   placeholder="شماره جدید (مثلاً 09121234567)"
//                   value={values.mobile}
//                   onChange={e => setFieldValue("mobile", toEnglishDigits(e.target.value))}
//                   autoComplete="off"
//                   style={{ textAlign: 'right' }}
//                 />
//                 <button
//                   className="btn btn-primary rounded-start d-flex align-items-center justify-content-center px-3"
//                   type="submit"
//                   disabled={isSubmitting}
//                   title="افزودن"
//                 >
//                   <PlusLg size={18} />
//                 </button>
//                 <ErrorMessage name="mobile" component="div" className="invalid-feedback" style={{ textAlign: 'right' }} />
//               </Form>
//             )}
//           </Formik>
//         </div>
//       </div>

//       <style jsx>{`
//         .page-wrapper {
//           height: 100vh;
//           background: linear-gradient(90deg, #2c3e50 0%, #425a72 48%, #84a98c);
//           font-family: 'Vazir', sans-serif;
//         }
//         .aliases-box {
//           background: white;
//           width: 100%;
//           max-width: 450px;
//           border-radius: 12px;
//           box-shadow:
//             0 10px 15px rgba(0, 0, 0, 0.1),
//             0 4px 6px rgba(0, 0, 0, 0.05);
//           direction: rtl;
//         }
//         .welcome-modal-backdrop {
//           position: fixed;
//           inset: 0;
//           background: rgba(0,0,0,0.4);
//           display: flex;
//           justify-content: center;
//           align-items: center;
//           z-index: 1050;
//           font-family: 'Vazir', sans-serif;
//         }
//         .welcome-modal {
//           background: white;
//           padding: 25px 30px;
//           border-radius: 10px;
//           max-width: 320px;
//           box-shadow:
//             0 5px 15px rgba(0,0,0,0.3);
//           text-align: center;
//         }
//         .welcome-modal h4 {
//           margin-bottom: 12px;
//           color: #0d6efd;
//         }
//         .welcome-modal p {
//           color: #444;
//           font-size: 15px;
//           line-height: 1.5;
//         }
//       `}</style>
//     </>
//   );
// }
