
import { Menu, Search, Bell } from "lucide-react";

function Header({ active, setMobileMenu }) {
  return (
    <header className="flex items-center justify-between mb-10">
      <div className="flex items-center gap-3">
        <button
          onClick={() => setMobileMenu(true)}
          className="lg:hidden text-gray-400"
        >
          <Menu />
        </button>

        <div>
          <p className="text-sm text-gray-500">
            Workspace / {active}
          </p>

          <h1 className="text-xl font-bold mt-1">
            {active}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button className="hidden sm:flex items-center gap-2 bg-[#171725] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-gray-400">
          <Search size={17} />
          Search
        </button>

        <button className="w-10 h-10 rounded-xl bg-[#171725] border border-white/10 flex items-center justify-center text-gray-400">
          <Bell size={18} />
        </button>

        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-blue-500 flex items-center justify-center font-bold text-sm">
          AD
        </div>
      </div>
    </header>
  );
}

export default Header;
