import React from 'react'
import { Link } from 'react-router-dom'
import {
  Flame,
  Gift,
  CalendarCheck,
} from 'lucide-react';


const CheckIn = () => {
  return (
      <div className="w-full px-3.5 pb-3 grid grid-cols-2 gap-2.5">
        {/* Task Reward */}
        <Link
          to="/account"
          className="bg-amber-500 text-white rounded-2xl p-2.5 border border-gray-200 shadow-xs flex items-center justify-between active:scale-[0.98] transition-all hover:border-blue-600 group"
        >
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Gift size={18} />
            </div>
            <div>
              <h4 className="text-sm font-bold">Task Reward</h4>
              <p className="text-xs">Get ₹100+ Free</p>
            </div>
          </div>
        </Link>

        {/* Daily Check-In */}
        <Link
          to="/account"
          className="bg-green-500 rounded-2xl p-2.5 border border-gray-200 shadow-xs flex items-center justify-between active:scale-[0.98] transition-all hover:border-blue-600 group"
        >
          <div className="flex items-center gap-2.5 text-white">
            <div className="w-9 h-9 rounded-xl bg-green-100 text-green-600 flex items-center justify-center group-hover:scale-105 transition-transform">
              <CalendarCheck size={18} />
            </div>
            <div>
              <h4 className="text-sm font-bold ">Check In</h4>
              <p className="text-xs font-semibold">Daily Bonus</p>
            </div>
          </div>
        </Link>
      </div>
  )
}

export default CheckIn