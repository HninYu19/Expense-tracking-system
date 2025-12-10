import React from "react";
import CARD_2 from "../../assets/images/card2.png";
import { LuTrendingUpDown } from "react-icons/lu";

const AuthLayout = ({ children }) => {
  return (
    <div className="flex">
      <div className="w-screen h-screen md:w-[60vw] px-12 pt-8 pb-12 overflow-auto">
        <h2 className="text-lg font-large text-black">Expense Tracker</h2>
        {children}
      </div>

      <div className="hidden md:block w-[40vw] h-screen bg-purple-50 bg-auth-bg-img bg-cover bg-no-repeat bg-center overflow-hidden p-8 relative">

        <div className="grid grid-cols-1 z-20">
          <StatsInfoCard
            icon={<LuTrendingUpDown />}
            label="Track Expenses"
            color="bg-primary"
          />
        </div>

        <img
          src={CARD_2}
          alt="card"
          className="w-64 lg:w-[90%] absolute bottom-10 shadow-lg shadow-purple-400/15"
        />
      </div>
    </div>
  );
};

export default AuthLayout;

const StatsInfoCard = ({ icon, label, value, color = "bg-blue-600" }) => {
  return (
    <div className="flex items-center gap-6 bg-white p-4 rounded-xl shadow-md shadow-purple-400/10 border border-gray-200/50 z-10">
      <div className={`w-12 h-12 flex items-center justify-center text-[25px] text-white ${color} rounded-full drop-shadow-xl`}>
        {icon}
      </div>
      <div className="flex flex-col justify-center">
        <h6 className="text-lg font-semibold text-gray-800">{label}</h6>
      </div>
    </div>
  );
};