import React, { useContext } from 'react';
import { SIDE_MENU_DATA } from '../../utils/data';
import { UserContext } from '../../context/UserContext';
import { useNavigate } from 'react-router-dom';
import CharAvatar from '../Cards/CharAvatar';

const SideMenu = ({ activeMenu }) => {
    const { user, logout } = useContext(UserContext);
    const navigate = useNavigate();

    const handleClick = (item) => { // Accept the full menu item instead of just route
        if (item.label === 'Logout') { // Check for logout label (not path)
            handleLogout();
            return;
        }
        navigate(item.path);
    };

    const handleLogout = () => {
        try {
            logout(); // Execute context logout first (clears localStorage)
            // Force a clean redirect (bypass react-router's internal state)
            window.location.href = '/login'; 
            // Optional: Clear any residual state
            navigate('/login', { replace: true });
        } catch (err) {
            console.error('Logout failed:', err);
            window.location.href = '/login'; // Fallback to raw redirect
        }
    };

    return (
        <div className="side-menu">
            <div className="flex flex-col items-center gap-3 mt-3 mb-6">
                {user?.profileImageUrl ? (
                    <img 
                        src={user?.profileImageUrl || ""}
                        alt="Profile Image"
                        className="w-20 h-20 bg-slate-400 rounded-full object-cover"
                    /> 
                ) : (
                    <CharAvatar 
                        fullName={user?.fullName} 
                        width="w-20" 
                        height="h-20" 
                        style="text-xl"
                    />
                )}
                <h5 className="text-grap-950 font-medium leading-6">
                    {user?.fullName || ""}
                </h5>
            </div>
            
            {SIDE_MENU_DATA.map((item, index) => (
                <button
                    key={`menu_${index}`}
                    className={`w-full flex items-center gap-4 text-[15px] ${
                        activeMenu === item.label ? 'font-bold text-primary' : 'text-gray-600'
                    } px-4 py-3 hover:bg-gray-100`}
                    onClick={() => handleClick(item)}
                >
                    <item.icon className="text-xl" />
                    {item.label}
                </button>
            ))}
        </div>
    );
};

export default SideMenu;