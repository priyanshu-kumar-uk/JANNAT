import React from 'react'
import {
  Flame,
  Gift,
  CalendarCheck,
} from 'lucide-react';
import { Link } from 'react-router-dom';

const GamesGrid = () => {
  return (
         <div className="w-full px-3.5">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5">
            <Flame size={15} className="text-blue-600" />
            <h3 className="text-xs font-bold text-black uppercase tracking-wider">
              Popular Games
            </h3>
          </div>
          <span className="text-[10px] font-semibold text-blue-600">Instant Payouts</span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {/* CARD 1: Fast-Parity */}
          <Link
            to="/parity"
            className="h-[185px] rounded-2xl p-3 flex flex-col items-center justify-between active:scale-[0.98] transition-all duration-150 shadow-sm relative overflow-hidden group border border-gray-200 bg-white hover:border-blue-600"
          >
            <img
              src="https://www.acewin.ink/_astro/fast-parity.Cw4eRbcT_Z591Fh.webp"
              alt="Fast-Parity"
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            <div className="relative z-10 self-start px-2 py-0.5 rounded-full bg-blue-600 text-white text-[9px] font-bold tracking-wider uppercase shadow-xs">
              30 Sec
            </div>
            <div className="relative z-10 w-full bg-black/60 backdrop-blur-xs py-1.5 px-2 rounded-xl text-center">
              <span className="text-white text-xs font-bold tracking-wide">Play Fast-Parity</span>
            </div>
          </Link>

          {/* CARD 2: MineSweeper */}
          <div className="h-[185px] rounded-2xl p-3 flex flex-col items-center justify-between shadow-sm relative overflow-hidden group border border-gray-200 bg-white">
            <img
              src="/banners/sweeper.png"
              alt="MineSweeper"
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            <div className="relative z-10 self-start px-2 py-0.5 rounded-full bg-blue-600 text-white text-[9px] font-bold tracking-wider uppercase shadow-xs">
              Instant
            </div>
            <div className="relative z-10 w-full bg-black/60 backdrop-blur-xs py-1.5 px-2 rounded-xl text-center">
              <span className="text-white text-xs font-bold tracking-wide">MineSweeper</span>
            </div>
          </div>

          {/* CARD 3: Crash */}
          <div className="h-[185px] rounded-2xl p-3 flex flex-col items-center justify-between shadow-sm relative overflow-hidden group border border-gray-200 bg-white">
            <img
              src="/banners/Crash.png"
              alt="Crash"
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            <div className="relative z-10 self-start px-2 py-0.5 rounded-full bg-blue-600 text-white text-[9px] font-bold tracking-wider uppercase shadow-xs">
              100x Multi
            </div>
            <div className="relative z-10 w-full bg-black/60 backdrop-blur-xs py-1.5 px-2 rounded-xl text-center">
              <span className="text-white text-xs font-bold tracking-wide">Crash Game</span>
            </div>
          </div>

          {/* CARD 4: Andar Bahar */}
          <div className="h-[185px] rounded-2xl p-3 flex flex-col items-center justify-between shadow-sm relative overflow-hidden group border border-gray-200 bg-white">
            <img
              src="/banners/Andar bahr.png"
              alt="Andar Bahar"
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            <div className="relative z-10 self-start px-2 py-0.5 rounded-full bg-blue-600 text-white text-[9px] font-bold tracking-wider uppercase shadow-xs">
              Live
            </div>
            <div className="relative z-10 w-full bg-black/60 backdrop-blur-xs py-1.5 px-2 rounded-xl text-center">
              <span className="text-white text-xs font-bold tracking-wide">Andar Bahar</span>
            </div>
          </div>
        </div>
      </div>
  )
}

export default GamesGrid