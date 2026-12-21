
import React, { useContext, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";

import Title from "../components/Title";
import CartTotal from "../components/CartTotal";
import { assets } from "../assets/assets";
import { ShopContext } from "../context/ShopContext";

const loadRazorpayScript = () => {
    return new Promise((resolve) => {
        const script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";

        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);

        document.body.appendChild(script);
    });
};

const PlaceOrder = () => {
    const [method, setMethod] = useState("cod");
    const [loading, setLoading] = useState(false);

    const {
        navigate,
        backendUrl,
        cartItems,
        products,
        getCartAmount,
        delivery_fee,
        clearCart,
    } = useContext(ShopContext);

    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        email: "",
        street: "",
        city: "",
        state: "",
        zipcode: "",
        country: "",
        phone: "",
    });

    const onChangeHandler = (event) => {
        const { name, value } = event.target;

        setFormData((data) => ({
            ...data,
            [name]: value,
        }));
    };

    const getOrderItems = () => {
        const items = [];

        for (const itemId in cartItems) {
            const product = products.find(
                (item) => item._id === itemId
            );

            if (!product) continue;

            for (const size in cartItems[itemId]) {
                const quantity = cartItems[itemId][size];

                if (quantity > 0) {
                    items.push({
                        ...product,
                        size,
                        quantity,
                    });
                }
            }
        }

        return items;
    };

    const onSubmitHandler = async (event) => {
        event.preventDefault();

        if (loading) return;

        const token = localStorage.getItem("token");

        if (!token) {
            toast.error("Please login before placing your order");
            navigate("/login");
            return;
        }

        const items = getOrderItems();

        if (items.length === 0) {
            toast.error("Your cart is empty");
            navigate("/cart");
            return;
        }

        const requiredFields = Object.entries(formData);

        for (const [key, value] of requiredFields) {
            if (!value.trim()) {
                toast.error(`Please enter your ${key}`);
                return;
            }
        }

        const amount = getCartAmount() + delivery_fee;

        try {
            setLoading(true);

            // CASH ON DELIVERY
            if (method === "cod") {
                const response = await axios.post(
                    backendUrl + "/api/order/place",
                    {
                        address: formData,
                        items,
                        amount,
                    },
                    {
                        headers: { token },
                    }
                );

                if (response.data.success) {
                    clearCart();
                    toast.success("Order placed successfully!");
                    navigate("/orders");
                } else {
                    toast.error(response.data.message);
                }

                return;
            }

            // RAZORPAY PAYMENT
            if (method === "razorpay") {
                const scriptLoaded = await loadRazorpayScript();

                if (!scriptLoaded) {
                    toast.error("Unable to load Razorpay checkout");
                    return;
                }

                // Create Razorpay order on backend
                const response = await axios.post(
                    backendUrl + "/api/order/razorpay",
                    {
                        address: formData,
                        items,
                        amount,
                    },
                    {
                        headers: { token },
                    }
                );

                if (!response.data.success) {
                    toast.error(response.data.message);
                    return;
                }

                const { order, key } = response.data;

                const options = {
                    key,
                    amount: order.amount,
                    currency: order.currency,
                    name: "Forever",
                    description: "Order Payment",
                    order_id: order.id,

                    prefill: {
                        name: `${formData.firstName} ${formData.lastName}`,
                        email: formData.email,
                        contact: formData.phone,
                    },

                    theme: {
                        color: "#000000",
                    },

                    handler: async (paymentResponse) => {
                        try {
                            const verifyResponse = await axios.post(
                                backendUrl + "/api/order/verifyrazorpay",
                                paymentResponse,
                                {
                                    headers: { token },
                                }
                            );

                            if (verifyResponse.data.success) {
                                clearCart();
                                toast.success("Payment successful! Order placed.");
                                navigate("/orders");
                            } else {
                                toast.error(
                                    verifyResponse.data.message ||
                                    "Payment verification failed"
                                );
                            }
                        } catch (error) {
                            console.error("Payment verification error:", error);
                            toast.error(
                                "Payment received but verification failed. Please contact support."
                            );
                        }
                    },

                    modal: {
                        ondismiss: () => {
                            toast.info("Payment window closed. Your order is still pending.");
                        },
                    },
                };

                const razorpay = new window.Razorpay(options);

                razorpay.on("payment.failed", (paymentError) => {
                    console.error("Razorpay payment failed:", paymentError);
                    toast.error(
                        paymentError.error.description ||
                        "Payment failed. Please try again."
                    );
                });

                razorpay.open();
            }

            if (method === "stripe") {
                toast.info("Stripe integration is not configured in this checkout yet.");
            }

        } catch (error) {
            console.error(
                "Order Error:",
                error.response?.data || error
            );

            toast.error(
                error.response?.data?.message ||
                "Unable to place order. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <form
            onSubmit={onSubmitHandler}
            className="flex flex-col sm:flex-row justify-between gap-4 pt-5 sm:pt-14 min-h-[80vh] border-t"
        >
            <div className="flex flex-col gap-4 w-full sm:max-w-[480px]">

                <div className="text-xl sm:text-2xl my-3">
                    <Title text1="DELIVERY" text2="INFORMATION" />
                </div>

                <div className="flex gap-3">
                    <input name="firstName" value={formData.firstName} onChange={onChangeHandler} className="border border-gray-300 rounded py-1.5 px-3.5 w-full" type="text" placeholder="First name" required />
                    <input name="lastName" value={formData.lastName} onChange={onChangeHandler} className="border border-gray-300 rounded py-1.5 px-3.5 w-full" type="text" placeholder="Last name" required />
                </div>

                <input name="email" value={formData.email} onChange={onChangeHandler} className="border border-gray-300 rounded py-1.5 px-3.5 w-full" type="email" placeholder="Email address" required />

                <input name="street" value={formData.street} onChange={onChangeHandler} className="border border-gray-300 rounded py-1.5 px-3.5 w-full" type="text" placeholder="Street" required />

                <div className="flex gap-3">
                    <input name="city" value={formData.city} onChange={onChangeHandler} className="border border-gray-300 rounded py-1.5 px-3.5 w-full" type="text" placeholder="City" required />
                    <input name="state" value={formData.state} onChange={onChangeHandler} className="border border-gray-300 rounded py-1.5 px-3.5 w-full" type="text" placeholder="State" required />
                </div>

                <div className="flex gap-3">
                    <input name="zipcode" value={formData.zipcode} onChange={onChangeHandler} className="border border-gray-300 rounded py-1.5 px-3.5 w-full" type="text" placeholder="Zipcode" required />
                    <input name="country" value={formData.country} onChange={onChangeHandler} className="border border-gray-300 rounded py-1.5 px-3.5 w-full" type="text" placeholder="Country" required />
                </div>

                <input name="phone" value={formData.phone} onChange={onChangeHandler} className="border border-gray-300 rounded py-1.5 px-3.5 w-full" type="tel" placeholder="Phone" required />
            </div>

            <div className="mt-8">
                <div className="mt-8 min-w-80">
                    <CartTotal />
                </div>

                <div className="mt-12">
                    <Title text1="PAYMENT" text2="METHOD" />

                    <div className="flex gap-3 flex-col lg:flex-row">

                        <div onClick={() => setMethod("stripe")} className="flex items-center gap-3 border p-2 px-3 cursor-pointer">
                            <p className={`min-w-3.5 h-3.5 border rounded-full ${method === "stripe" ? "bg-green-400" : ""}`}></p>
                            <img className="h-5 mx-4" src={assets.stripe_logo} alt="Stripe" />
                        </div>

                        <div onClick={() => setMethod("razorpay")} className="flex items-center gap-3 border p-2 px-3 cursor-pointer">
                            <p className={`min-w-3.5 h-3.5 border rounded-full ${method === "razorpay" ? "bg-green-400" : ""}`}></p>
                            <img className="h-5 mx-4" src={assets.razorpay_logo} alt="Razorpay" />
                        </div>

                        <div onClick={() => setMethod("cod")} className="flex items-center gap-3 border p-2 px-3 cursor-pointer">
                            <p className={`min-w-3.5 h-3.5 border rounded-full ${method === "cod" ? "bg-green-400" : ""}`}></p>
                            <p className="text-gray-500 text-sm font-medium mx-4">
                                CASH ON DELIVERY
                            </p>
                        </div>
                    </div>

                    <div className="w-full text-end mt-8">
                        <button
                            type="submit"
                            disabled={loading}
                            className="bg-black text-white px-16 py-3 text-sm disabled:opacity-50"
                        >
                            {loading ? "PLEASE WAIT..." : "PLACE ORDER"}
                        </button>
                    </div>
                </div>
            </div>
        </form>
    );
};

export default PlaceOrder;
