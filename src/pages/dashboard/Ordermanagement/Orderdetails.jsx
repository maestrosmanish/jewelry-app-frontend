import React, { useEffect, useState } from "react";

const OrderDetails = () => {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState("all");
  const token = localStorage.getItem('adminToken');
  const baseUrl = import.meta.env.VITE_API_URL;

  // Fetch all orders
  const fetchOrders = async () => {
    try {
      const res = await fetch(`${baseUrl}/order/get`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to fetch orders");
      const result = await res.json();
      setOrders(result);
    } catch (err) {
      console.error("Error:", err);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // Status color helper
  const getStatusColor = (status) => {
    switch (status) {
      case "pending":
        return "bg-yellow-200 text-yellow-800";
      case "processing":
        return "bg-blue-200 text-blue-800";
      case "shipped":
        return "bg-purple-200 text-purple-800";
      case "delivered":
        return "bg-green-200 text-green-800";
      case "cancelled":
        return "bg-red-200 text-red-800";
      case "returned":
        return "bg-gray-300 text-gray-800";
      default:
        return "bg-gray-200 text-gray-800";
    }
  };

  // Update status handler
  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      let url = `${baseUrl}/order/update/${orderId}`;
      let method = "PUT";
      let body = { status: newStatus };

      if (newStatus === "cancelled") {
        url = `${baseUrl}/order/cancel/${orderId}`;
        body = {};
      }

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: Object.keys(body).length ? JSON.stringify(body) : null,
      });

      if (!res.ok) throw new Error("Failed to update status");
      const data = await res.json();

      setOrders((prev) =>
        prev.map((o) => (o._id === data.order._id ? data.order : o))
      );
    } catch (err) {
      console.error("Error updating status:", err);
    }
  };

  // Filtered orders
  const filteredOrders =
    filter === "all" ? orders : orders.filter((o) => o.status === filter);

  return (
    <div className="p-4 space-y-4 overflow-auto">
      {/* Filter */}
      <div className="flex gap-2 items-center">
        <label className="font-semibold">Filter by Status:</label>
        <select
          className="border rounded px-2 py-1"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="all">All</option>
          <option value="pending">Pending</option>
          <option value="processing">Processing</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
          <option value="returned">Returned</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full border bg-white shadow-md rounded">
          <thead>
            <tr className="bg-gray-100">
              <th className="p-2 border">Order ID</th>
              <th className="p-2 border">Status</th>
              <th className="p-2 border">Payment</th>
              <th className="p-2 border">Total Price</th>
              <th className="p-2 border">Discount</th>
              <th className="p-2 border">Products</th>
              <th className="p-2 border">Address</th>
              <th className="p-2 border">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.length === 0 && (
              <tr>
                <td colSpan="8" className="text-center py-4">
                  No orders found.
                </td>
              </tr>
            )}

            {filteredOrders.map((order) => (
              <tr key={order._id} className="border-b">
                <td className="p-2 border">{order._id}</td>
                <td className="p-2 border">
                  <span
                    className={`px-2 py-1 rounded ${getStatusColor(
                      order.status
                    )}`}
                  >
                    {order.status.toUpperCase()}
                  </span>
                </td>
                <td className="p-2 border">{order.paymentMethod}</td>
                <td className="p-2 border">INR {order.totalPrice}</td>
                <td className="p-2 border">INR {order.totalDiscount}</td>
                <td className="p-2 border">
                  {order.products.map((p) => (
                    <div key={p._id} className="flex items-center gap-2 mb-1">
                      {p.product?.images?.length > 0 ? (
                        <img
                          src={p.product.images[0]}
                          alt={p.product.name}
                          className="w-10 h-10 object-cover rounded"
                        />
                      ) : (
                        <div className="w-10 h-10 bg-gray-200 flex items-center justify-center rounded text-xs">
                          N/A
                        </div>
                      )}
                      <div>
                        <p className="text-sm font-medium">
                          {p.product?.name || "Not available"}
                        </p>
                        <p className="text-xs">
                          Qty: {p.quantity} | INR {p.price}
                        </p>
                      </div>
                    </div>
                  ))}
                </td>
                <td className="p-2 border text-sm">
                  {order.address.fullName} <br />
                  {order.address.street}, {order.address.city},{" "}
                  {order.address.state} - {order.address.pincode} <br />
                  Phone: {order.address.phone}
                </td>
                <td className="p-2 border">
                  <div className="flex flex-col gap-1">
                    {order.status === "pending" && (
                      <button
                        onClick={() => handleUpdateStatus(order._id, "processing")}
                        className="px-2 py-1 bg-blue-500 text-white rounded text-xs"
                      >
                        Mark Processing
                      </button>
                    )}
                    {["pending", "processing"].includes(order.status) && (
                      <button
                        onClick={() => handleUpdateStatus(order._id, "cancelled")}
                        className="px-2 py-1 bg-red-500 text-white rounded text-xs"
                      >
                        Cancel
                      </button>
                    )}
                    {order.status === "processing" && (
                      <button
                        onClick={() => handleUpdateStatus(order._id, "shipped")}
                        className="px-2 py-1 bg-purple-500 text-white rounded text-xs"
                      >
                        Mark Shipped
                      </button>
                    )}
                    {order.status === "shipped" && (
                      <button
                        onClick={() => handleUpdateStatus(order._id, "delivered")}
                        className="px-2 py-1 bg-green-500 text-white rounded text-xs"
                      >
                        Mark Delivered
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default OrderDetails;
