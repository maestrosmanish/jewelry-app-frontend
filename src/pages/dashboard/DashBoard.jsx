import React, { useEffect, useRef, useState } from 'react';
import {
  FaBars, FaMoon, FaBell, FaUser, FaSearch,
  FaShoppingCart, FaTachometerAlt, FaUsers, FaBox, FaHome
} from 'react-icons/fa';
import Chart, { Colors } from 'chart.js/auto';
import userIcon from '../../assets/img/user.png';
import boxIcon from '../../assets/img/boxes.png';
import logo from '../../assets/img/logo.svg';
import logoIcon from '../../assets/img/icons/Image.jfif'

import { useMediaQuery } from 'react-responsive';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { IoClose } from "react-icons/io5";

export default function DashBoard() {
  const [isCollapsed, setIsCollapsed] = useState(true);
  const [openDropdown, setOpenDropdown] = useState(null);
  const statsChartRef = useRef(null);
  const isTabletOrMobile = useMediaQuery({ query: '(max-width: 768px)' });
  const [isMobile, setIsMobile] = useState(isTabletOrMobile);
  const navigate = useNavigate();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState("User");
  const [profileType,setProfileType] = useState("Admin");

  useEffect(() => {
    setIsMobile(isTabletOrMobile);
    if (isTabletOrMobile) setOpenDropdown(null);
  }, [isTabletOrMobile]);

  const toggleSidebar = () => setIsCollapsed(!isCollapsed);

  const menuItems = [
    { label: "Dashboard", icon: <FaHome /> },
    { label: "Product Management", icon: <FaBox />, submenu: ["Add Product", "Add Category", "Discounts and Pricing", "All Products"] },
    { label: "User Management", icon: <FaUsers />, submenu: ["All Users", "Add User", "User Roles"] },
    { label: "Orders", icon: <FaShoppingCart />, submenu: ["All Orders", "Order details", "Completed Orders"] },
  ];

  useEffect(() => {
    const token = localStorage.getItem("adminToken");
    const userId = localStorage.getItem("userId");
    const name = localStorage.getItem("adminName");
    setUserName(name);
    if (token && userId) {
      setIsLoggedIn(true);
      const name = localStorage.getItem("userName");
       setProfileType(localStorage.getItem("adminProfilePic")) 
       console.log(profileType)
      if (name) setUserName(name);
    } else {
      setIsLoggedIn(false);
    }
  }, []);

  const handleLogin = () => {
    navigate("/Signin"); 
  }; 
  
  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("userId");
    localStorage.removeItem("adminName");
    setIsLoggedIn(false);
    navigate("/Signin");
  };

  return (
    <div className="flex h-screen overflow-hidden bg-gray-100">
      {/* Sidebar */}
      <aside
        className={`
          transition-all duration-300 ease-in-out bg-white h-full flex flex-col border-r border-gray-200
          ${isCollapsed ? 'w-0 sm:w-[70px]' : 'w-full sm:w-[250px] p-4'}
          sm:relative fixed top-0 left-0 z-50
          overflow-hidden shadow-lg
        `}
      >
        {/* Close button for mobile */}
        <button 
          onClick={() => setIsCollapsed(true)} 
          className="absolute top-3 right-3 sm:hidden text-gray-600 hover:text-red-500 text-xl font-bold p-1"
        >
          <IoClose />
        </button>

        {/* Logo Section */}
        <div className="flex  gap-2 p-3 pt-5 mb-6">
          <img 
            src={isCollapsed ? logoIcon : logo} 
            alt="Shree Balaji Jewelers" 
            className={`transition-all duration-300 ${isCollapsed ? '  h-8 w-8' : ' w-0 h-0'}`} 
          />
          {!isCollapsed && (
            <span className="text-lg font-bold text-gray-800 w-full ">
              Shree Balaji Jewelers
            </span>
          )}
        </div>

        {/* Navigation Menu */}
        <ul className="flex flex-col gap-1 px-1 mt-2">
          {menuItems.map((item, index) => (
            <li key={index} className="flex flex-col">
              <div
                className={`
                  flex items-center ${isCollapsed ? 'justify-center' : 'justify-start'} 
                  gap-3 h-12 rounded-lg transition-all duration-300 px-3
                  ${index === 0 ? 'bg-blue-50 text-blue-600' : 'hover:bg-blue-50 hover:text-blue-600 text-gray-600'}
                  cursor-pointer font-medium
                `}
                onClick={() => setOpenDropdown(openDropdown === index ? null : index)}
              >
                <span className="text-lg">{item.icon}</span>
                <span className={`${isCollapsed ? 'opacity-0 w-0 overflow-hidden hidden' : 'opacity-100'} whitespace-nowrap transition-all duration-300`}>
                  {item.label}
                </span>
              </div>

              {item.submenu && openDropdown === index && !isCollapsed && (
                <ul className="flex flex-col pl-12 mt-1 gap-1">
                  {item.submenu.map((subItem, subIndex) => (
                    <li key={subIndex} className="text-gray-500 hover:text-blue-600 cursor-pointer h-10 flex items-center text-sm">
                      <Link to={`/${item.label.toLowerCase().replace(/\s+/g, '-')}/${subItem.toLowerCase().replace(/\s+/g, '-')}`}>
                        {subItem}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </aside>

      {/* Main Content */}
      <div className={`flex-1 transition-all duration-300 ease-in-out ${isCollapsed ? 'sm:w-[70px]' : 'sm:w-[250px]'}  min-h-screen flex flex-col`}>
        {/* Header */}
        <header className="flex items-center justify-between p-4 bg-white shadow-sm h-16 border-b border-gray-200">
          <button 
            onClick={toggleSidebar} 
            className="p-2 text-gray-600 hover:bg-gray-100 rounded-md transition-colors"
          >
            <FaBars className="w-5 h-5" />
          </button>

          {/* Removed Search Bar */}

          <div className="flex gap-3 items-center">
            {/* Theme Toggle */}
            <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-full transition-colors">
              <FaMoon className="w-4 h-4" />
            </button>
            
            {/* Notifications */}
            <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-full transition-colors relative">
              <FaBell className="w-4 h-4" />
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
                3
              </span>
            </button>

            {/* Profile Section */}
            <div className="flex items-center gap-3 pl-3 border-l border-gray-200">
              <img 
                className="h-10 w-10 rounded-full border-2 border-gray-300 object-cover" 
                src={profileType} 
                alt="Profile" 
              />
              
              <div className="hidden sm:flex flex-col">
                <span className="text-sm font-medium text-gray-800">{userName}</span>
                <span className="text-xs text-gray-500">Admin</span>
              </div>

              {isLoggedIn ? (
                <button
                  onClick={handleLogout}
                  className="ml-2 px-3 py-1.5 bg-red-500 text-white text-sm rounded-md hover:bg-red-600 transition-colors"
                >
                  Logout
                </button>
              ) : (
                <button
                  onClick={handleLogin}
                  className="ml-2 px-3 py-1.5 bg-blue-500 text-white text-sm rounded-md hover:bg-blue-600 transition-colors"
                >
                  Login
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-auto">
          <Outlet />
        </div>
      </div>
    </div>
  );
}