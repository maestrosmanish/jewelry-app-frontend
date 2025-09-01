import React, { useState, useEffect } from "react";
import { FaArrowLeft, FaEnvelope, FaPhone, FaMapMarkerAlt, FaUser } from "react-icons/fa";
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const UserDetails = ({ userId, onBack }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem('adminToken');
  const baseUrl = import.meta.env.VITE_API_URL;
 console.log(token);
  const fetchUserDetails = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${baseUrl}/admin/users`, {
        headers: { 
          "authorization":`Bearer ${token}`,
          'Content-Type':'application/json'   // ✅ fixed
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch user details');
      }
      
      const userData = await response.json();
      console.log(userData);
      setUser(userData);
    } catch (error) {
      console.error("Error:", error);
      toast.error("User details not loaded!");
    } finally {
      setLoading(false);
    }
  }; 

  // ✅ run only once or when token changes
  useEffect(() => {
    fetchUserDetails();
  }, [token]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">User not found</p>
        <button
          onClick={onBack}
          className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
        >
          <FaArrowLeft className="inline mr-2" />
          Back to Users
        </button>
      </div>
    );
  }



  return (
    <div className="p-6">
      <ToastContainer position="top-right" autoClose={3000} />
      
      {/* Back Button */}
      <button
        onClick={onBack}
        className="flex items-center text-blue-500 hover:text-blue-700 mb-6"
      >
        <FaArrowLeft className="mr-2" />
        Back to Users
      </button>

      {/* User Details Card */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-6 text-white">
          <div className="flex items-center">
            <div className="w-20 h-20 bg-white bg-opacity-20 rounded-full flex items-center justify-center text-2xl font-bold">
              {user.fullName?.charAt(0).toUpperCase()}
            </div>
            <div className="ml-6">
              <h1 className="text-2xl font-bold">{user.fullName}</h1>
              <p className="text-blue-100">{user.role} • {user.isActive ? 'Active' : 'Inactive'}</p>
            </div>
          </div>
        </div>

        {/* Details */}
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Personal Information */}
            <div>
              <h2 className="text-lg font-semibold mb-4 flex items-center">
                <FaUser className="mr-2 text-blue-500" />
                Personal Information
              </h2>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-600">Full Name</label>
                  <p className="text-gray-900">{user.fullName}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600">Email</label>
                  <p className="text-gray-900">{user.email}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600">Phone</label>
                  <p className="text-gray-900">{user.phone}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600">User ID</label>
                  <p className="text-gray-900 text-sm">{user._id}</p>
                </div>
              </div>
            </div>

            {/* Account Information */}
            <div>
              <h2 className="text-lg font-semibold mb-4 flex items-center">
              
                Account Information
              </h2>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-600">Role</label>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    user.role === 'admin' 
                      ? 'bg-purple-100 text-purple-800' 
                      : 'bg-blue-100 text-blue-800'
                  }`}>
                    {user.role}
                  </span>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600">Status</label>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    user.isActive 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {user.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600">Joined Date</label>
                  <p className="text-gray-900">{new Date(user.createdAt).toLocaleDateString('en-IN')}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600">Last Updated</label>
                  <p className="text-gray-900">{new Date(user.updatedAt).toLocaleDateString('en-IN')}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Address Information */}
          {user.address && (
            <div className="mt-6">
              <h2 className="text-lg font-semibold mb-4 flex items-center">
                <FaMapMarkerAlt className="mr-2 text-red-500" />
                Address Information
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-600">Street</label>
                  <p className="text-gray-900">{user.address.street || 'N/A'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600">City</label>
                  <p className="text-gray-900">{user.address.city || 'N/A'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600">State</label>
                  <p className="text-gray-900">{user.address.state || 'N/A'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600">Pincode</label>
                  <p className="text-gray-900">{user.address.pincode || 'N/A'}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserDetails;