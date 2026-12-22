
import React, { useContext, useEffect, useState } from "react";
import axios from "axios";
import { ShopContext } from "../context/ShopContext";
import Title from "../components/Title";
import { toast } from "react-toastify";

const Orders = () => {
    const { backendUrl, currency, token } = useContext(ShopContext);

    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    // Fetch actual customer orders from MongoDB
    const fetchOrders = async () => {
        if (!token) {
            setOrders([]);
            setLoading(false);
            return;
        }

        try {
            setLoading(true);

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
                toast.error(
                    response.data.message || "Unable to fetch orders"
                );
            }

        } catch (error) {
            console.error("Fetch User Orders Error:", error);

            toast.error(
                error.response?.data?.message ||
                "Failed to load your orders"
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, [token, backendUrl]);

    // Format order date
    const formatDate = (date) => {
        if (!date) return "N/A";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    // Status colors
    const getStatusColor = (status) => {
        switch (status) {
            case "Delivered":
                return "bg-green-500";

            case "Shipped":
            case "Out for delivery":
                return "bg-blue-500";

            case "Packing":
                return "bg-orange-500";

            case "Payment Pending":
                return "bg-yellow-500";

            case "Order Placed":
                return "bg-green-500";

            default:
                return "bg-gray-400";
        }
    };

    return (
        <div className="border-t pt-16 min-h-[60vh]">

            {/* Heading */}
            <div className="text-2xl mb-6">
                <Title text1={"MY"} text2={"ORDERS"} />
            </div>

            {/* Loading */}
            {loading && (
                <p className="text-center py-10 text-gray-500">
                    Loading your orders...
                </p>
            )}

            {/* No Orders */}
            {!loading && orders.length === 0 && (
                <div className="text-center py-16">
                    <p className="text-gray-600 text-lg font-medium">
                        You haven't placed any orders yet.
                    </p>

                    <p className="text-gray-400 text-sm mt-2">
                        Your orders will appear here after checkout.
                    </p>
                </div>
            )}

            {/* Actual Orders */}
            {!loading && orders.map((order) => (
                <div
                    key={order._id}
                    className="py-4 border-t border-b text-gray-700 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
                >

                    {/* Products */}
                    <div className="flex flex-col gap-5">

                        {order.items?.map((item, index) => {
                            const productImage = Array.isArray(item.image)
                                ? item.image[0]
                                : item.image;

                            return (
                                <div
                                    key={item._id || index}
                                    className="flex items-start gap-5 text-sm"
                                >
                                    <img
                                        className="w-16 sm:w-20 h-20 object-contain"
                                        src={productImage}
                                        alt={item.name || "Product"}
                                    />

                                    <div>
                                        <p className="sm:text-base font-medium">
                                            {item.name}
                                        </p>

                                        <div className="flex flex-wrap items-center gap-3 mt-2 text-base text-gray-700">
                                            <p className="text-lg">
                                                {currency}{item.price}
                                            </p>

                                            <p>
                                                Quantity: {item.quantity}
                                            </p>

                                            {item.size && (
                                                <p>
                                                    Size: {item.size}
                                                </p>
                                            )}
                                        </div>

                                        <p className="mt-2">
                                            Order Date:{" "}
                                            <span className="text-gray-400">
                                                {formatDate(order.date)}
                                            </span>
                                        </p>
                                    </div>
                                </div>
                            );
                        })}

                    </div>

                    {/* Order Status */}
                    <div className="md:w-1/2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">

                        <div className="flex items-center gap-2">
                            <p
                                className={`min-w-2 h-2 rounded-full ${getStatusColor(
                                    order.status
                                )}`}
                            />

                            <p className="text-sm md:text-base font-medium">
                                {order.status || "Order Placed"}
                            </p>
                        </div>

                        <div className="text-sm text-gray-500">
                            Order Total:{" "}
                            <span className="font-semibold text-gray-800">
                                {currency}{order.amount}
                            </span>
                        </div>

                    </div>

                </div>
            ))}

        </div>
    );
};

export default Orders;
