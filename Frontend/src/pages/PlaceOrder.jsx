
import React, { useContext, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";

import { ShopContext } from "../context/ShopContext";
import Title from "../components/Title";

const PlaceOrder = () => {
    const {
        navigate,
        backendUrl,
        token,
        cartItems,
        products,
        productsLoading,
        directBuyItem,
        getCartAmount,
        delivery_fee,
        clearCart,
        clearDirectBuy,
        currency,
    } = useContext(ShopContext);

    const [method, setMethod] = useState("Razorpay");
    const [loading, setLoading] = useState(false);

    const [address, setAddress] = useState({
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

    // Check whether checkout is from Buy Now
    const isBuyNow = Boolean(directBuyItem);

    // Prepare order items
    const getOrderItems = () => {
        const items = [];

        // BUY NOW: Only selected product
        if (directBuyItem) {
            const product = products.find(
                (item) =>
                    String(item._id || item.id) ===
                    String(directBuyItem.itemId)
            );

            if (!product) return [];

            items.push({
                ...product,
                size: directBuyItem.size,
                quantity: Number(directBuyItem.quantity) || 1,
            });

            return items;
        }

        // NORMAL CART: All cart products
        for (const itemId in cartItems) {
            const product = products.find(
                (item) =>
                    String(item._id || item.id) === String(itemId)
            );

            if (!product) continue;

            for (const size in cartItems[itemId]) {
                const quantity = Number(cartItems[itemId][size]);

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

    const orderItems = getOrderItems();

    // Calculate subtotal for the current checkout
    const subtotal = orderItems.reduce(
        (total, item) =>
            total +
            Number(item.price || 0) *
            Number(item.quantity || 0),
        0
    );

    const totalAmount = subtotal + (
        orderItems.length > 0 ? delivery_fee : 0
    );

    // Clear only the correct order source after success
    const clearSuccessfulOrder = () => {
        if (isBuyNow) {
            clearDirectBuy();
        } else {
            clearCart();
        }
    };

    // Address input handler
    const onChangeHandler = (event) => {
        const { name, value } = event.target;

        setAddress((previousAddress) => ({
            ...previousAddress,
            [name]: value,
        }));
    };

    // Load Razorpay SDK
    const loadRazorpay = () => {
        return new Promise((resolve) => {
            if (window.Razorpay) {
                resolve(true);
                return;
            }

            const script = document.createElement("script");

            script.src =
                "https://checkout.razorpay.com/v1/checkout.js";

            script.onload = () => resolve(true);
            script.onerror = () => resolve(false);

            document.body.appendChild(script);
        });
    };

    // Cash on Delivery
    const placeOrderCOD = async (orderData) => {
        try {
            const response = await axios.post(
                `${backendUrl}/api/order/place`,
                orderData,
                {
                    headers: {
                        token,
                    },
                }
            );

            if (response.data.success) {
                toast.success("Order placed successfully!");

                clearSuccessfulOrder();

                navigate("/orders");
            } else {
                toast.error(
                    response.data.message ||
                    "Unable to place order"
                );
            }
        } catch (error) {
            console.error("COD Order Error:", error);

            toast.error(
                error.response?.data?.message ||
                "Unable to place your order"
            );
        }
    };

    // Razorpay Payment
    const placeOrderRazorpay = async (orderData) => {
        try {
            const scriptLoaded = await loadRazorpay();

            if (!scriptLoaded) {
                toast.error("Razorpay SDK failed to load");
                return;
            }

            // Create Razorpay order on backend
            const response = await axios.post(
                `${backendUrl}/api/order/razorpay`,
                orderData,
                {
                    headers: {
                        token,
                    },
                }
            );

            if (!response.data.success) {
                toast.error(
                    response.data.message ||
                    "Unable to create payment"
                );
                return;
            }

            const { order, key } = response.data;

            if (!order?.id || !key) {
                toast.error("Invalid Razorpay order response");
                return;
            }

            const options = {
                key,
                amount: order.amount,
                currency: order.currency || "INR",
                name: "Forever",
                description: "Order Payment",
                order_id: order.id,

                handler: async (paymentResponse) => {
                    try {
                        // Verify payment on backend
                        const verifyResponse = await axios.post(
                            `${backendUrl}/api/order/verifyrazorpay`,
                            {
                                razorpay_order_id:
                                    paymentResponse.razorpay_order_id,

                                razorpay_payment_id:
                                    paymentResponse.razorpay_payment_id,

                                razorpay_signature:
                                    paymentResponse.razorpay_signature,
                            },
                            {
                                headers: {
                                    token,
                                },
                            }
                        );

                        if (verifyResponse.data.success) {
                            toast.success(
                                "Payment successful! Order placed."
                            );

                            clearSuccessfulOrder();

                            navigate("/orders");
                        } else {
                            toast.error(
                                verifyResponse.data.message ||
                                "Payment verification failed"
                            );
                        }
                    } catch (error) {
                        console.error(
                            "Payment Verification Error:",
                            error
                        );

                        toast.error(
                            error.response?.data?.message ||
                            "Payment verification failed"
                        );
                    }
                },

                prefill: {
                    name: `${address.firstName} ${address.lastName}`,
                    email: address.email,
                    contact: address.phone,
                },

                theme: {
                    color: "#000000",
                },

                modal: {
                    ondismiss: () => {
                        toast.info("Payment window closed");
                    },
                },
            };

            const paymentObject = new window.Razorpay(options);

            paymentObject.on("payment.failed", (response) => {
                console.error(
                    "Razorpay Payment Failed:",
                    response.error
                );

                toast.error(
                    response.error?.description ||
                    "Payment failed. Please try again."
                );
            });

            paymentObject.open();

        } catch (error) {
            console.error("Razorpay Order Error:", error);

            toast.error(
                error.response?.data?.message ||
                "Unable to initiate Razorpay payment"
            );
        }
    };

    // Submit order
    const onSubmitHandler = async (event) => {
        event.preventDefault();

        if (loading) return;

        if (!token) {
            toast.error("Please login before placing an order");
            navigate("/login");
            return;
        }

        if (productsLoading) {
            toast.info("Please wait, products are loading");
            return;
        }

        if (orderItems.length === 0) {
            toast.error(
                isBuyNow
                    ? "Selected product not found. Please try Buy Now again."
                    : "Your cart is empty"
            );

            if (isBuyNow) {
                navigate("/collection");
            } else {
                navigate("/cart");
            }

            return;
        }

        try {
            setLoading(true);

            const orderData = {
                address,
                items: orderItems,
                amount: totalAmount,
            };

            if (method === "COD") {
                await placeOrderCOD(orderData);
            } else {
                await placeOrderRazorpay(orderData);
            }

        } catch (error) {
            console.error("Place Order Error:", error);
            toast.error("Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    return (
        <form
            onSubmit={onSubmitHandler}
            className="flex flex-col sm:flex-row justify-between gap-4 pt-5 sm:pt-14 min-h-[80vh] border-t"
        >

            {/* Delivery Address */}

            <div className="flex flex-col gap-4 w-full sm:max-w-[480px]">

                <div className="text-xl sm:text-2xl my-3">
                    <Title
                        text1="DELIVERY"
                        text2="INFORMATION"
                    />
                </div>

                <div className="flex gap-3">
                    <input
                        required
                        name="firstName"
                        value={address.firstName}
                        onChange={onChangeHandler}
                        className="border border-gray-300 rounded py-2 px-3.5 w-full"
                        type="text"
                        placeholder="First Name"
                    />

                    <input
                        required
                        name="lastName"
                        value={address.lastName}
                        onChange={onChangeHandler}
                        className="border border-gray-300 rounded py-2 px-3.5 w-full"
                        type="text"
                        placeholder="Last Name"
                    />
                </div>

                <input
                    required
                    name="email"
                    value={address.email}
                    onChange={onChangeHandler}
                    className="border border-gray-300 rounded py-2 px-3.5 w-full"
                    type="email"
                    placeholder="Email Address"
                />

                <input
                    required
                    name="street"
                    value={address.street}
                    onChange={onChangeHandler}
                    className="border border-gray-300 rounded py-2 px-3.5 w-full"
                    type="text"
                    placeholder="Street"
                />

                <div className="flex gap-3">
                    <input
                        required
                        name="city"
                        value={address.city}
                        onChange={onChangeHandler}
                        className="border border-gray-300 rounded py-2 px-3.5 w-full"
                        type="text"
                        placeholder="City"
                    />

                    <input
                        required
                        name="state"
                        value={address.state}
                        onChange={onChangeHandler}
                        className="border border-gray-300 rounded py-2 px-3.5 w-full"
                        type="text"
                        placeholder="State"
                    />
                </div>

                <div className="flex gap-3">
                    <input
                        required
                        name="zipcode"
                        value={address.zipcode}
                        onChange={onChangeHandler}
                        className="border border-gray-300 rounded py-2 px-3.5 w-full"
                        type="text"
                        placeholder="PIN Code"
                    />

                    <input
                        required
                        name="country"
                        value={address.country}
                        onChange={onChangeHandler}
                        className="border border-gray-300 rounded py-2 px-3.5 w-full"
                        type="text"
                        placeholder="Country"
                    />
                </div>

                <input
                    required
                    name="phone"
                    value={address.phone}
                    onChange={onChangeHandler}
                    className="border border-gray-300 rounded py-2 px-3.5 w-full"
                    type="tel"
                    placeholder="Phone Number"
                />

            </div>

            {/* Order Summary and Payment */}

            <div className="mt-8 w-full sm:max-w-[450px]">

                {/* Order Summary */}

                <div className="border p-5">

                    <div className="text-xl mb-5">
                        <Title
                            text1="ORDER"
                            text2="SUMMARY"
                        />
                    </div>

                    <p className="text-sm text-gray-500 mb-4">
                        {isBuyNow
                            ? "Checkout mode: Buy Now"
                            : "Checkout mode: Shopping Cart"}
                    </p>

                    {orderItems.map((item, index) => (
                        <div
                            key={`${item._id || item.id}-${item.size}-${index}`}
                            className="flex justify-between gap-3 py-3 border-b text-sm"
                        >
                            <div>
                                <p className="font-medium">
                                    {item.name}
                                </p>

                                <p className="text-gray-500">
                                    Size: {item.size} | Qty: {item.quantity}
                                </p>
                            </div>

                            <p className="font-medium">
                                {currency}
                                {Number(item.price) * Number(item.quantity)}
                            </p>
                        </div>
                    ))}

                    <div className="flex justify-between py-3 text-sm">
                        <p>Subtotal</p>
                        <p>{currency}{subtotal}</p>
                    </div>

                    <div className="flex justify-between py-3 text-sm">
                        <p>Delivery Fee</p>
                        <p>{currency}{orderItems.length > 0 ? delivery_fee : 0}</p>
                    </div>

                    <div className="flex justify-between border-t pt-4 mt-2 font-bold">
                        <p>Total</p>
                        <p>{currency}{totalAmount}</p>
                    </div>

                </div>

                {/* Payment Method */}

                <div className="mt-12">

                    <div className="text-xl my-4">
                        <Title
                            text1="PAYMENT"
                            text2="METHOD"
                        />
                    </div>

                    <div className="flex flex-col gap-3">

                        <div
                            onClick={() => setMethod("Razorpay")}
                            className="flex items-center gap-3 border p-3 cursor-pointer"
                        >
                            <span
                                className={`min-w-3.5 h-3.5 rounded-full border ${
                                    method === "Razorpay"
                                        ? "bg-green-500"
                                        : ""
                                }`}
                            />

                            <span className="text-sm font-medium">
                                Razorpay (UPI / Cards / Net Banking)
                            </span>
                        </div>

                        <div
                            onClick={() => setMethod("COD")}
                            className="flex items-center gap-3 border p-3 cursor-pointer"
                        >
                            <span
                                className={`min-w-3.5 h-3.5 rounded-full border ${
                                    method === "COD"
                                        ? "bg-green-500"
                                        : ""
                                }`}
                            />

                            <span className="text-sm font-medium">
                                Cash On Delivery
                            </span>
                        </div>

                    </div>

                    {/* Submit Button */}

                    <div className="w-full text-end mt-8">

                        <button
                            type="submit"
                            disabled={loading || productsLoading || orderItems.length === 0}
                            className="bg-black text-white px-16 py-3 text-sm disabled:opacity-50"
                        >
                            {loading
                                ? "PLEASE WAIT..."
                                : method === "COD"
                                ? "PLACE ORDER"
                                : "PROCEED TO PAYMENT"}
                        </button>

                    </div>

                </div>

            </div>

        </form>
    );
};

export default PlaceOrder;
