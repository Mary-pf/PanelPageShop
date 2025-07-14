"use client";

import React, { createContext, useState, useContext } from "react";
import FullScreenLoader from "@/components/FullScreenLoader";

const LoadingContext = createContext();

export const useLoading = () => useContext(LoadingContext);

export const LoadingProvider = ({ children }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [text, setText] = useState("در حال بارگذاری...");

  const showLoader = (message = "در حال بارگذاری...") => {
    setText(message);
    setIsLoading(true);
  };

  const hideLoader = () => {
    setIsLoading(false);
  };

  return (
    <LoadingContext.Provider value={{ showLoader, hideLoader }}>
      {isLoading && <FullScreenLoader text={text} />}
      {children}
    </LoadingContext.Provider>
  );
};
