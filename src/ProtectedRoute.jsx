import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";

const ProtectedRoute = () => {
  const location = useLocation();
  const [isAllowed, setIsAllowed] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("adminToken");
  //  console.log(token);
    if (!token) {
      toast.error("Please login first!");
      setIsAllowed(false);
    } else {
      setIsAllowed(true);
    }
  }, []);

  if (isAllowed === null) {
    return null; 
  }

  if (!isAllowed) {
    return <Navigate to="/Signin" state={{ from: location }} replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
