import React from 'react'
import useAuth from '../../hooks/useAuth';
import { Link } from 'react-router-dom';

const HomeBalance = () => {

    const { user, isAuthenticated } = useAuth();


    return (
        <div className="w-full px-3.5 pt-3">
            <div className="w-full  bg-orange-100 rounded-2xl p-4 text-black shadow-sm border border-amber-200">
                <div className="flex  items-center justify-between">
                    {/* Left Balance Display */}
                    <div>
                        <div className="flex items-center gap-1.5 text-amber-900">
                            <span className="text-[11px] font-semibold tracking-wider uppercase">
                                Available Points
                            </span>
                            <span className="text-[9px] bg-orange-50 text-amber-600 font-bold px-1.5 py-0.5 rounded border border-orange-200">
                                Active
                            </span>
                        </div>

                        <div className="flex items-baseline mt-1 text-amber-900">
                            <span className="text-2xl font-bold  tracking-tight leading-none">
                                ₹{user?.amount.toFixed(2) || "---"}
                            </span>
                            <span className="text-[11px] font-bold  ml-1.5">INR</span>
                        </div>

                        <div className="mt-2 flex items-center gap-1.5 text-[10px] text-amber-900  font-mono">
                            <span>{user?.phone ? `+91 ${user.phone}` : (user?.referCode ? `REF: ${user.referCode}` : "")}</span>
                        </div>
                    </div>

                    {/* Right Action Buttons */}
                    {isAuthenticated ? <div className="flex flex-col gap-2 shrink-0">
                        <Link
                            to="/recharge"
                            className="w-24 py-1.5 bg-blue-500 hover:bg-blue-700 text-white text-xs font-bold rounded-full shadow-sm active:scale-95 transition-transform text-center block"
                        >
                            Recharge
                        </Link>
                        <Link
                            to="/withdraw"
                            className="w-24 py-1.5 bg-white hover:bg-gray-50 border border-rose-600 text-orange-600 text-xs font-bold rounded-full active:scale-95 transition-transform text-center block"
                        >
                            Withdraw
                        </Link>
                    </div> : <div className="flex flex-col gap-2 shrink-0">
                        <Link
                            to="/login"
                            className="w-24 py-1.5 bg-blue-600 text-white text-xs font-bold rounded-full shadow-sm active:scale-95 transition-transform text-center block"
                        >
                            Login
                        </Link>
                        <Link
                            to="/register"
                            className="w-24 py-1.5 bg-amber-100 border border-rose-600 text-orange-600 text-xs font-bold rounded-full active:scale-95 transition-transform text-center block"
                        >
                            Register
                        </Link>
                    </div>}


                </div>
            </div>
        </div>

    )
}

export default HomeBalance