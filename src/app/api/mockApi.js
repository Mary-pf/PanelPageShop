// src/api/mockApi.js

export const getWalletBalance = async () => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({ balance: 154000 }); // تومان
      }, 500);
    });
  };
  
  export const getKeyCount = async () => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({ count: 7 }); // تعداد کلید
      }, 500);
    });
  };
  