import React, { useState } from "react";
import { useRouter } from "next/navigation";  // توجه: توی app router اینه
import { BsWallet2 } from "react-icons/bs";


const StatusWallet = () => {
    const [walletBalance, setWalletBalance] = useState(0);
const router = useRouter();

      
    return (
      <div
        className="dropdown-item d-flex justify-content-between align-items-center py-1 px-2"
         onClick={() => router.push("/wallet")}
        style={{ cursor: "pointer" }}
      >
        {/* سمت راست: آیکون و متن کیف پول */}
        <div className="d-flex align-items-center gap-2">
          <BsWallet2 size={16} />
          <span>کیف پول</span>
        </div>

        {/* سمت چپ: موجودی */}
        <span className="text-muted small">
          {walletBalance.toLocaleString()} تومان
        </span>
      </div>
    );
}

export default StatusWallet;
