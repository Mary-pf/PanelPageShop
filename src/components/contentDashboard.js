// const contentDashboard = () => {
//     return(
//           <div className="content p-3" style={{ backgroundColor: "#f8f9fa", minHeight: "100vh" }}>
//   <h5 className="mb-4">داشبورد شما</h5>

//   {/* کارت‌های آماری */}
//   <div className="row g-3 mb-4">
//   <InfoCard icon={<FaMoneyBillWave />} title="درآمد تست‌ها" value="۵۰۰ هزار تومان" />
//   <InfoCard icon={<FaUsers />} title="درآمد از مراجعین" value="۱.۲ میلیون تومان" />
//   <InfoCard icon={<FaUser />} title="تعداد مراجعین در ماه" value="۱۵ نفر" />
//   <InfoCard icon={<FaGift />} title="باقی‌مانده اشتراک" value="۱۵ روز" isProgress percent={60} />
//   <InfoCard icon={<FaRedo />} title="میزان بازگشت وجه" value="۲۵٪" />
//   <InfoCard
//   icon={<FaCalendarAlt />}
//   title="تقویم کاری"
//   value="مشاهده"
//   isClickable
//   onClick={() => setShowCalendarModal(true)}
// />
// <InfoCard icon={<FaClock />} title="مجموع ساعات جلسات" value="۱۲ ساعت" />
// <InfoCard icon={<FaUndoAlt />} title="میزان بازگشت مراجعه" value="..." />
// <InfoCard icon={<MdEvent />} title="جلسه بعدی" value="..." />


// </div>


//   {/* چارت درآمد */}
//   <div className="card shadow-sm rounded-4 p-3 mb-3">
//     <h6 className="mb-3">نمودار درآمد ماهانه</h6>
//     <Chart
//       options={{
//         chart: { id: "income-chart", toolbar: { show: false } },
//         xaxis: { categories: ["فروردین", "اردیبهشت", "خرداد", "تیر"] },
//         colors: ["#0d6efd"],
//         dataLabels: { enabled: false },
//       }}
//       series={[{ name: "درآمد", data: [400, 700, 1000, 900] }]}
//       type="area"
//       height={300}
//     />
//   </div>
// </div>
//     )
// }

// export default contentDashboard;