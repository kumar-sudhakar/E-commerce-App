
import React, { useContext, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";

import { ShopContext } from "../context/ShopContext";
import Title from "../components/Title";
import CartTotal from "../components/CartTotal";

const PlaceOrder = () => {
  const {
    navigate,
    backendUrl,
    token,
    cartItems,
    products,
    getCartAmount,
    delivery_fee,
    clearCart,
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

  const onChangeHandler = (event) => {
    const { name, value } = event.target;

    setAddress((data) => ({
      ...data,
      [name]: value,
    }));
  };

  // Prepare cart items for backend
  const getOrderItems = () => {
    const items = [];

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

  // Load Razorpay checkout script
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

        clearCart();
        navigate("/orders");
      } else {
        toast.error(
          response.data.message || "Unable to place order"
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
          response.data.message || "Unable to create payment"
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

              clearCart();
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

    const items = getOrderItems();

    if (items.length === 0) {
      toast.error("Your cart is empty");
      navigate("/cart");
      return;
    }

    try {
      setLoading(true);

      const amount = getCartAmount() + delivery_fee;

      const orderData = {
        address,
        items,
        amount,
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

      {/* Cart Total and Payment */}

      <div className="mt-8 w-full sm:max-w-[450px]">
        <div className="mt-8 min-w-80">
          <CartTotal />
        </div>

        <div className="mt-12">
          <div className="text-xl my-4">
            <Title
              text1="PAYMENT"
              text2="METHOD"
            />
          </div>

          {/* Payment Methods */}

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
              disabled={loading}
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
