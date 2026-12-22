
import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { toast } from "react-toastify";

import { backendUrl, currency } from "../App";
import { assets } from "../assets/assets";

const Order = ({ token }) => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(false);
    const [updatingOrder, setUpdatingOrder] = useState("");

    // Fetch all orders
    const fetchAllOrders = useCallback(async () => {
        if (!token) return;

        try {
            setLoading(true);

            const response = await axios.post(
                backendUrl + "/api/order/list",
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
                toast.error(response.data.message || "Unable to fetch orders");
            }

        } catch (error) {
            console.error("Fetch Orders Error:", error);

            toast.error(
                error.response?.data?.message || "Failed to fetch orders"
            );

        } finally {
            setLoading(false);
        }
    }, [token]);

    // Update order status
    const statusHandler = async (e, orderId) => {
        const status = e.target.value;

        try {
            setUpdatingOrder(orderId);

            const response = await axios.post(
                backendUrl + "/api/order/status",
                {
                    orderId,
                    status,
                },
                {
                    headers: {
                        token,
                    },
                }
            );

            if (response.data.success) {
                toast.success(response.data.message || "Order status updated");

                setOrders((previousOrders) =>
                    previousOrders.map((order) =>
                        order._id === orderId
                            ? { ...order, status }
                            : order
                    )
                );

            } else {
                toast.error(response.data.message || "Status update failed");
            }

        } catch (error) {
            console.error("Update Status Error:", error);

            toast.error(
                error.response?.data?.message || "Failed to update order status"
            );

        } finally {
            setUpdatingOrder("");
        }
    };

    useEffect(() => {
        fetchAllOrders();
    }, [fetchAllOrders]);

    return (
        <div className="w-full">

            <div className="flex items-center justify-between mb-5">
                <h3 className="text-xl font-semibold text-gray-800">
                    Order Management
                </h3>

                <button
                    onClick={fetchAllOrders}
                    disabled={loading}
                    className="bg-black text-white px-4 py-2 rounded-md text-sm disabled:bg-gray-400"
                >
                    {loading ? "Loading..." : "Refresh"}
                </button>
            </div>

            {/* Loading */}
            {loading && orders.length === 0 && (
                <p className="text-center py-10 text-gray-500">
                    Loading orders...
                </p>
            )}

            {/* No Orders */}
            {!loading && orders.length === 0 && (
                <div className="border rounded-lg bg-white p-10 text-center">
                    <img
                        src={assets.parcel_icon}
                        alt="No orders"
                        className="w-16 mx-auto mb-4 opacity-50"
                    />

                    <p className="text-gray-600 font-medium">
                        No orders found
                    </p>

                    <p className="text-gray-400 text-sm mt-2">
                        Customer orders will appear here after they place an order.
                    </p>
                </div>
            )}

            {/* Orders */}
            <div>
                {orders.map((order) => (
                    <div
                        key={order._id}
                        className="grid grid-cols-1 sm:grid-cols-[0.5fr_2fr_1fr] lg:grid-cols-[0.5fr_2fr_1fr_1fr_1fr] gap-4 items-start border-2 border-gray-200 bg-white p-5 md:p-8 my-3 text-xs sm:text-sm text-gray-700 rounded-md"
                    >

                        {/* Parcel Icon */}
                        <img
                            src={assets.parcel_icon}
                            className="w-12"
                            alt="Parcel"
                        />

                        {/* Customer and Items */}
                        <div>

                            <div>
                                {order.items?.map((item, index) => (
                                    <p key={index} className="py-0.5">
                                        {item.name} x {item.quantity}
                                        {item.size && (
                                            <span> ({item.size})</span>
                                        )}
                                    </p>
                                ))}
                            </div>

                            <p className="mb-2 mt-3 font-medium text-gray-800">
                                {order.address?.firstName || ""}{" "}
                                {order.address?.lastName || ""}
                            </p>

                            <div>
                                <p>
                                    {order.address?.street || ""}
                                </p>

                                <p>
                                    {[
                                        order.address?.city,
                                        order.address?.state,
                                        order.address?.country,
                                        order.address?.zipcode,
                                    ]
                                        .filter(Boolean)
                                        .join(", ")}
                                </p>
                            </div>

                            <p className="mt-1">
                                {order.address?.phone || "No phone number"}
                            </p>

                            <p className="mt-2 text-gray-400 text-[11px]">
                                Order ID: {order._id}
                            </p>

                        </div>

                        {/* Payment Details */}
                        <div>

                            <p className="text-sm sm:text-[15px] font-medium">
                                Items: {order.items?.length || 0}
                            </p>

                            <p className="mt-3">
                                Method: {order.paymentMethod}
                            </p>

                            <p>
                                Payment:{" "}
                                <span className={order.payment ? "text-green-600" : "text-orange-500"}>
                                    {order.payment ? "Done" : "Pending"}
                                </span>
                            </p>

                            <p>
                                Date:{" "}
                                {order.date
                                    ? new Date(order.date).toLocaleString()
                                    : "N/A"}
                            </p>

                        </div>

                        {/* Amount */}
                        <p className="text-sm sm:text-[15px] font-semibold text-gray-800">
                            {currency} {order.amount}
                        </p>

                        {/* Order Status */}
                        <select
                            value={order.status || "Order Placed"}
                            disabled={updatingOrder === order._id}
                            className="p-2 font-semibold border rounded-md outline-none disabled:bg-gray-100"
                            onChange={(e) =>
                                statusHandler(e, order._id)
                            }
                        >
                            <option value="Payment Pending">
                                Payment Pending
                            </option>

                            <option value="Order Placed">
                                Order Placed
                            </option>

                            <option value="Packing">
                                Packing
                            </option>

                            <option value="Shipped">
                                Shipped
                            </option>

                            <option value="Out for delivery">
                                Out for delivery
                            </option>

                            <option value="Delivered">
                                Delivered
                            </option>
                        </select>

                    </div>
                ))}
            </div>

        </div>
    );
};

export default Order;
