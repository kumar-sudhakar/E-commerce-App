
import React, { useContext, useEffect, useState } from "react";
import axios from "axios";
import { ShopContext } from "../context/ShopContext";
import Title from "../components/Title";
import { toast } from "react-toastify";

const Orders = () => {
    const {
        currency,
        backendUrl,
        token,
        products,
    } = useContext(ShopContext);

    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    // Fetch logged-in user's orders
    const fetchOrders = async () => {
        if (!token) {
            setOrders([]);
            setLoading(false);
            return;
        }

        try {
            setLoading(true);

            const response = await axios.post(
                `${backendUrl}/api/order/userorders`,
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
            console.error(
                "Fetch Orders Error:",
                error.response?.data || error.message
            );

            toast.error(
                error.response?.data?.message || "Failed to fetch orders"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, [token]);

    // Format order date
    const formatDate = (date) => {
        if (!date) return "N/A";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    // Find product details
    const getProductDetails = (orderItem) => {
        const product = products.find(
            (item) =>
                item._id === orderItem._id ||
                item._id === orderItem.productId
        );

        return product || orderItem;
    };

    return (
        <div className="border-t pt-16">
            <div className="text-2xl">
                <Title text1={"MY"} text2={"ORDERS"} />
            </div>

            {loading ? (
                <p className="text-center py-16 text-gray-500">
                    Loading your orders...
                </p>
            ) : !token ? (
                <p className="text-center py-16 text-gray-500">
                    Please login to view your orders.
                </p>
            ) : orders.length === 0 ? (
                <div className="text-center py-16">
                    <p className="text-gray-600 text-lg">
                        You haven't placed any orders yet.
                    </p>
                    <p className="text-gray-400 text-sm mt-2">
                        Your orders will appear here after checkout.
                    </p>
                </div>
            ) : (
                <div>
                    {orders.map((order, index) => (
                        <div
                            key={order._id || index}
                            className="py-6 border-b border-gray-200"
                        >
                            {/* Order information */}
                            <div className="flex flex-col sm:flex-row sm:justify-between gap-2 mb-4 text-sm text-gray-500">
                                <p>
                                    Order ID:{" "}
                                    <span className="text-gray-700">
                                        {order._id}
                                    </span>
                                </p>

                                <p>
                                    Date:{" "}
                                    <span className="text-gray-700">
                                        {formatDate(order.date)}
                                    </span>
                                </p>
                            </div>

                            {/* Order products */}
                            <div className="flex flex-col gap-5">
                                {(order.items || []).map((item, itemIndex) => {
                                    const product = getProductDetails(item);

                                    const image = Array.isArray(product.image)
                                        ? product.image[0]
                                        : product.image;

                                    return (
                                        <div
                                            key={itemIndex}
                                            className="flex flex-col md:flex-row md:items-center md:justify-between gap-4"
                                        >
                                            <div className="flex items-start gap-5 text-sm">
                                                <img
                                                    className="w-16 sm:w-20 object-contain"
                                                    src={image}
                                                    alt={product.name || "Product"}
                                                />

                                                <div>
                                                    <p className="sm:text-base font-medium text-gray-800">
                                                        {product.name || "Product"}
                                                    </p>

                                                    <div className="flex flex-wrap items-center gap-3 mt-2 text-gray-600">
                                                        <p>
                                                            {currency}
                                                            {product.price ?? item.price ?? 0}
                                                        </p>

                                                        <p>
                                                            Quantity:{" "}
                                                            {item.quantity || 1}
                                                        </p>

                                                        {item.size && (
                                                            <p>
                                                                Size: {item.size}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Order status and payment */}
                            <div className="mt-5 pt-4 border-t flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
                                <div className="flex flex-col gap-2 text-sm">
                                    <p>
                                        Payment Method:{" "}
                                        <span className="text-gray-600">
                                            {order.paymentMethod}
                                        </span>
                                    </p>

                                    <p>
                                        Payment Status:{" "}
                                        <span
                                            className={
                                                order.payment
                                                    ? "text-green-600"
                                                    : "text-orange-500"
                                            }
                                        >
                                            {order.payment ? "Paid" : "Pending"}
                                        </span>
                                    </p>

                                    <p>
                                        Total Amount:{" "}
                                        <span className="font-medium text-gray-800">
                                            {currency}{order.amount}
                                        </span>
                                    </p>
                                </div>

                                <div className="flex items-center gap-3">
                                    <p className="w-2 h-2 rounded-full bg-green-500"></p>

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
