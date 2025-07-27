import axios from "axios";

const cartApi = axios.create({
  baseURL: "https://api.braintest.ir/v1/pay/cart/",
  headers: {
    "Content-Type": "application/json",
  },
});

export default cartApi;
