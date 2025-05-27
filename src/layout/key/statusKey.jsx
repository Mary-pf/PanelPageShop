import React, { useEffect, useState } from "react";
import {
  BsKey,
} from "react-icons/bs";
import { useNavigate } from "react-router-dom";

const StatusKeys = () => {
  const [activeKeysCount, setActiveKeysCount] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const keys = localStorage.getItem("activeKeysCount");
    if (keys) setActiveKeysCount(Number(keys));
  }, []);

  return (
    <div
                       className="dropdown-item d-flex justify-content-between align-items-center py-1 px-2"
                       onClick={() => navigate("/key")}
                       style={{ cursor: "pointer" }}
                     >
                       {/* سمت راست: آیکون و متن کیف پول */}
                       <div className="d-flex align-items-center gap-2">
                         <BsKey size={16} />
                         <span>کلید</span>
                       </div>
   
                       {/* سمت چپ: موجودی */}
                       <span className="text-muted small">
                         {activeKeysCount} فعال
                       </span>
                     </div>
  );
};

export default StatusKeys;
