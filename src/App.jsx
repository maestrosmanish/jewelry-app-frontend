import { useState, useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import "./App.css";

// Components
import Addproduct from "./pages/dashboard/Productmanagement/Addproduct";
import Addcategory from "./pages/dashboard/Productmanagement/Addcategory";
import Section from "./pages/dashboard/section/Section";
import ProductTable from "./pages/dashboard/Productmanagement/ProductTable";
import DashBoard from "./pages/dashboard/DashBoard";
import Orderdetails from "./pages/dashboard/Ordermanagement/Orderdetails";
import AdminOrdersTable from "./pages/dashboard/Ordermanagement/AdminOrdersTable";
import ProductPriceUpdate from "./pages/dashboard/Productmanagement/ProductPriceUpdate";
import AdminForm from "./pages/AdminForm/AdminForm";
import AdminLoginForm from "./pages/AdminForm/AdminLoginForm";
import UserDetails from "./pages/dashboard/Usermanagement/UserDetails";
import UserTable from "./pages/dashboard/Usermanagement/UserTable";
import AddUser from "./pages/dashboard/Usermanagement/AddUser";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import ErrorBoundary from "./ErrorBoundary";
import ProtectedRoute from "./ProtectedRoute";

// Loader Component
const Loader = () => (
  <div className="fixed inset-0 bg-white bg-opacity-80 flex items-center justify-center z-50">
    <div className="flex flex-col items-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      <p className="mt-3 text-gray-600">Loading...</p>
    </div>
  </div>
);

// Error Component
const Error = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-800 mb-4">404</h1>
        <p className="text-xl text-gray-600 mb-8">Page Not Found</p>
        <a
          href="/dashboard"
          className="px-6 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
        >
          Go to Dashboard
        </a>
      </div>
    </div>
  );
};

function App() {
  const [loading, setLoading] = useState(false);
  const location = useLocation();

  // Show loader on route changes
  useEffect(() => {
    setLoading(true);

    const timer = setTimeout(() => {
      setLoading(false);
    }, 500);

    return () => clearTimeout(timer);
  }, [location.pathname]);

  return (
    <>
      {loading && <Loader />}

      <ToastContainer
        position="top-right"
        autoClose={3000} // 3 sec me band hoga
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />

      <Routes>
        {/* Public Routes */}
        <Route path="/Signup" element={<AdminForm />} />
        <Route path="/Signin" element={<AdminLoginForm />} />

        {/* Protected Routes */}
        <Route element={<ProtectedRoute />}>
          <Route
            path="/"
            element={
              <ErrorBoundary>
                <DashBoard />
              </ErrorBoundary>
            }
          >
            <Route index element={<Section />} />
            <Route path="/dashboard" element={<Section />} />

            {/* Product Management Routes */}
            <Route path="/product-management">
              <Route path="add-product" element={<Addproduct />} />
              <Route path="add-category" element={<Addcategory />} />
              <Route path="all-products" element={<ProductTable />} />
              <Route
                path="discounts-and-pricing"
                element={<ProductPriceUpdate />}
              />
            </Route>

            {/* Order Management Routes */}
            <Route path="/orders">
              <Route path="all-orders" element={<Orderdetails />} />
              <Route path="order-details" element={<AdminOrdersTable />} />
            </Route>

            {/* User management Routes */}
            <Route path="/user-management">
              <Route path="all-users" element={<UserTable />} />
              <Route path="add-user" element={<AddUser />} />
              <Route path="user-details" element={<UserDetails />} />
            </Route>
          </Route>
        </Route>

        {/* 404 Route */}
        <Route path="*" element={<Error />} />
      </Routes>
    </>
  );
}

export default App;
