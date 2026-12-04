
import {
  Bell,
  Search,
  UserRound,
  ChevronDown,
} from "lucide-react";

import { useSelector } from "react-redux";

const Header = () => {
  const { user } = useSelector((state) => state.auth);

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white px-8">
      {/* Search */}
      <div className="relative w-80">
        <Search
          size={19}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
        />

        <input
          type="text"
          placeholder="Search anything..."
          className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />
      </div>

      {/* Right section */}
      <div className="flex items-center gap-5">
        <button
          type="button"
          className="relative rounded-full p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
          aria-label="Notifications"
        >
          <Bell size={21} />
          <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-red-500" />
        </button>

        <div className="h-8 w-px bg-slate-200" />

        {/* User profile */}
        <button
          type="button"
          className="flex items-center gap-3 rounded-lg p-1 transition hover:bg-slate-50"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-blue-600">
            <UserRound size={21} />
          </div>

          <div className="text-left">
            <p className="max-w-40 truncate text-sm font-semibold text-slate-800">
              {user?.name || "My Account"}
            </p>

            <p className="max-w-40 truncate text-xs text-slate-500">
              {user?.email || "Shopper"}
            </p>
          </div>

          <ChevronDown size={17} className="text-slate-400" />
        </button>
      </div>
    </header>
  );
};

export default Header;
