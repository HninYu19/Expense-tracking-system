import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from "./pages/Auth/Login";
import SignUp from "./pages/Auth/SignUp";
import Home from "./pages/Auth/DashBoard/Home";
import Income from "./pages/Auth/DashBoard/Income";
import Expense from "./pages/Auth/DashBoard/Expense";
import { UserProvider } from './context/UserContext';
import { Toaster } from 'react-hot-toast';

const App = () => {
  return (
    <UserProvider>
      <Router>
        <div>
        <Routes>
          <Route path="/" element={<Navigate to="/login" />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/dashboard" element={<Home/> } />
          <Route path="/income" element={<Income /> } />
          <Route path="/expense" element={<Expense /> } />
          </Routes>
          </div>
        <Toaster
          toastOptions={{
            className: "",
            style: {
              fontSize:'13px'
            },
          }}
        />
      </Router>
    </UserProvider>
  );
};

export default App;

const Root = () => {
  const token = localStorage.getItem("accessToken");
  return token ? <Navigate to="/dashboard" /> : <Navigate to="/login" />;
};