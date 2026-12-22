"use client";

import { HeroUIProvider } from "@heroui/react";
import React, { ReactNode } from "react";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import TopNav from "./navbar/TopNav";

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <HeroUIProvider>
      <ToastContainer position="bottom-right" hideProgressBar className="z-50" />
      <TopNav />
      {children}
    </HeroUIProvider>
  );
}
