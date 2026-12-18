
import { useState } from "react";
import { Outlet } from "react-router-dom";

import Sidebar from "../components/layout/Sidebar";
import Header from "../components/layout/Header";

export default function MainLayout() {
  const [mobileMenu, setMobileMenu] = useState(false);

  return (
    <div className="min-h-screen bg-[#0B0B14] text-white flex">
      <Sidebar
        mobileMenu={mobileMenu}
        setMobileMenu={setMobileMenu}
      />

      <main className="flex-1 min-w-0 p-5 md:p-8 lg:p-10">
        <Header setMobileMenu={setMobileMenu} />

        <Outlet />
      </main>
    </div>
  );
}
