
import React, { useContext, useEffect, useState } from "react";
import axios from "axios";
import { ShopContext } from "../context/ShopContext";
import Title from "../components/Title";

const Orders = () => {
  const { backendUrl, token, products, currency } = useContext(ShopContext);

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchOrders = async () => {
    if (!token) {
      setOrders([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await axios.post(
        backendUrl + "/api/order/userorders",
        {},
        {
          headers: {
            token,
          },
        }
      );

      if (response.data.success) {
        setOrders(response.data.orders || []);
      } else {
        setError(response.data.message || "Unable to fetch your orders.");
      }
    } catch (err) {
      console.error("Fetch Orders Error:", err);
      setError(
        err.response?.data?.message || "Something went wrong while fetching orders."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [token, backendUrl]);

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="border-t pt-16">
      <div className="text-2xl">
        <Title text1={"MY"} text2={"ORDERS"} />
      </div>

      {loading ? (
        <p className="text-center py-12 text-gray-500">
          Loading your orders...
        </p>
      ) : error ? (
        <div className="text-center py-12">
          <p className="text-red-500 mb-4">{error}</p>
          <button
            onClick={fetchOrders}
            className="border px-5 py-2 text-sm hover:bg-black hover:text-white transition"
          >
            Try Again
          </button>
        </div>
      ) : !token ? (
        <p className="text-center py-12 text-gray-500">
          Please login to view your orders.
        </p>
      ) : orders.length === 0 ? (
        <p className="text-center py-12 text-gray-500">
          You haven't placed any orders yet.
        </p>
      ) : (
        <div>
          {orders.map((order, index) => (
            <div
              key={order._id || index}
              className="py-6 border-b border-gray-200"
            >
              <div className="flex flex-col gap-4">
                {order.items?.map((item, itemIndex) => {
                  const product = products.find(
                    (product) =>
                      product._id === item._id ||
                      product._id === item.productId
                  );

                  const image =
                    item.image?.[0] ||
                    (Array.isArray(item.image) ? item.image[0] : item.image) ||
                    product?.image?.[0];

                  const name = item.name || product?.name || "Product";
                  const price = item.price ?? product?.price ?? 0;

                  return (
                    <div
                      key={item._id || itemIndex}
                      className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 text-gray-700"
                    >
                      <div className="flex items-start gap-5">
                        {image ? (
                          <img
                            className="w-16 sm:w-20 object-contain"
                            src={image}
                            alt={name}
                          />
                        ) : (
                          <div className="w-16 sm:w-20 h-20 bg-gray-100 flex items-center justify-center text-xs text-gray-400">
                            No Image
                          </div>
                        )}

                        <div>
                          <p className="sm:text-base font-medium">{name}</p>

                          <div className="flex flex-wrap items-center gap-3 mt-2 text-sm">
                            <p>
                              {currency}
                              {price}
                            </p>
                            <p>Quantity: {item.quantity || 1}</p>
                            {item.size && <p>Size: {item.size}</p>}
                          </div>

                          <p className="mt-2 text-sm">
                            Order Date:{" "}
                            <span className="text-gray-400">
                              {formatDate(order.date)}
                            </span>
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-5 pt-4 border-t border-gray-100 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div className="text-sm text-gray-600 space-y-1">
                  <p>
                    Order ID:{" "}
                    <span className="text-gray-400">{order._id}</span>
                  </p>
                  <p>
                    Payment:{" "}
                    <span className="text-gray-400">
                      {order.paymentMethod}
                    </span>
                  </p>
                  <p>
                    Payment Status:{" "}
                    <span
                      className={
                        order.payment ? "text-green-600" : "text-orange-500"
                      }
                    >
                      {order.payment ? "Paid" : "Pending"}
                    </span>
                  </p>
                  <p className="font-medium text-gray-800">
                    Total: {currency}
                    {order.amount}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-green-500"></span>
                  <p className="text-sm md:text-base font-medium">
                    {order.status || "Order Placed"}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Orders;
