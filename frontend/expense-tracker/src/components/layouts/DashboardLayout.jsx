import React, { useContext } from "react";
import { UserContext } from "../../context/UserContext";
import Navbar from "./Navbar";
import SideMenu from "./SideMenu";

const DashBoardLayout = ({ children, activeMenu }) => {
    const { user } = useContext(UserContext);

    console.log("Dashboard Layout - User exists:", !!user);

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar activeMenu={activeMenu} />
            
            <div className="flex min-h-[calc(100vh-61px)]">
                {user && (
                    <div className="w-64 min-w-[256px] bg-white border-r border-gray-200 shadow-sm">
                        <SideMenu activeMenu={activeMenu} />
                    </div>
                )}
                
                <div className={`flex-1 p-6 overflow-auto ${!user ? 'w-full' : ''}`}>
                    {children}
                </div>
            </div>
        </div>
    );
};
export default DashBoardLayout;