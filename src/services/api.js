// File: services/api.js
import axios from "axios";

const API_BASE = "https://api.braintest.ir/v1/pay";
const api = axios.create({ baseURL: API_BASE });

let invoiceCache = null;
let paymentCache = null;

export const getInvoice = async (forceRefresh = false) => {
  if (!forceRefresh && invoiceCache) return invoiceCache;

  const token = localStorage.getItem("loginToken");
  const headers = token ? { Authorization: `Bearer ${token}` } : {};

  const res = await api.get("/invoice", { headers });
  const raw = res.data?.official_information
            ?? res.data?.data?.official_information
            ?? res.data?.data
            ?? res.data
            ?? null;

  const normalized = {
    is_legal_person: !!raw?.is_legal_person,
    city: raw?.city ?? "",
    post_code: raw?.post_code ?? "",
    address: raw?.address ?? "",
    first_name: raw?.first_name ?? "",
    last_name: raw?.last_name ?? "",
    mobile: raw?.mobile ?? "",
    national_code: raw?.national_code ?? "",
    co_name: raw?.co_name ?? "",
    registration_code: raw?.registration_code ?? "",
    national_id: raw?.national_id ?? "",
    phone: raw?.phone ?? "",
  };

  invoiceCache = normalized;
  return normalized;
};

export const saveInvoice = async (data) => {
  const token = localStorage.getItem("loginToken");
  const headers = token ? { Authorization: `Bearer ${token}` } : {};

  const res = await api.post("/invoice", data, { headers });
  invoiceCache = res.data?.data?.official_information ?? res.data?.data ?? res.data ?? invoiceCache;
  return invoiceCache;
};

export const getPayments = async (params = {}, forceRefresh = false) => {
  if (!forceRefresh && paymentCache) return paymentCache;

  const token = localStorage.getItem("loginToken");
  const headers = token ? { Authorization: `Bearer ${token}` } : {};

  const res = await api.get("/history/", { params, headers });
  const results = Array.isArray(res.data?.results?.transactions) 
                    ? res.data.results.transactions 
                    : (Array.isArray(res.data?.results) ? res.data.results : (Array.isArray(res.data) ? res.data : []));

  paymentCache = { payments: results, count: res.data?.count ?? results.length };
  return paymentCache;
};
