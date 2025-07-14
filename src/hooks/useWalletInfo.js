import { useEffect, useState } from "react";
// import axios from "axios";
import axios from '@/lib/axiosInstance';


const API_BASE = "https://api.braintest.ir/v1";

export default function useWalletInfo() {
  const [walletInfo, setWalletInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchWallet = async () => {
      const token = localStorage.getItem("loginToken");
      if (!token) {
        setError("توکن پیدا نشد");
        setLoading(false);
        return;
      }

      try {
        const res = await axios.get(`${API_BASE}/wallet/`, {
          headers: {
            Authorization: `Token ${token}`,
          },
           timeout:100000
        });
        setWalletInfo(res.data);
      } catch (err) {
        console.error("خطا در دریافت اطلاعات کیف پول:", err);
        setError("دریافت اطلاعات کیف پول با خطا مواجه شد.");
      } finally {
        setLoading(false);
      }
    };

    fetchWallet();
  }, []);

  return { walletInfo, loading, error };
}
