import { useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserContext } from '../context/UserContext';
import axiosInstance from "../utils/axiosInstance";
import { API_PATHS } from "../utils/api";

export const useUserAuth = () => {
    const { user, login, logout } = useContext(UserContext);
    const navigate = useNavigate();

    useEffect(() => {
        const token = localStorage.getItem('accessToken');
        if (!token) {
            if (window.location.pathname !== '/login') {
                logout();
                navigate('/login', { replace: true });
            }
            return;
        }

        if (user) return;

        let isMounted = true;
        const fetchUserInfo = async () => {
            try {
                const response = await axiosInstance.get(API_PATHS.AUTH.GET_USER_INFO);
                if (isMounted && response.data) {
                    login(response.data, token);
                }
            } catch (error) {
                console.error("Failed to fetch user info:", error);
                if (isMounted && error.response?.status !== 401) {
                    if (window.location.pathname !== '/login') {
                        logout();
                        navigate('/login', { replace: true });
                    }
                }
            }
        };

        fetchUserInfo();

        return () => {
            isMounted = false;
        };
    }, [login, logout, navigate, user]);
    
    // Return FULL user object (including _id/email for data isolation)
    return user; 
};