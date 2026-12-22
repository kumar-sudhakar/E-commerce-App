
import React, { createContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { products as localProducts } from "../assets/assets";

export const ShopContext = createContext();

const ShopContextProvider = ({ children }) => {
    const navigate = useNavigate();

    const currency = "₹";
    const delivery_fee = 10;

    const backendUrl = (
        import.meta.env.VITE_BACKEND_URL || "http://localhost:4000"
    ).replace(/\/$/, "");

    // Authentication
    const [token, setToken] = useState(
        () => localStorage.getItem("token") || ""
    );

    // Search
    const [search, setSearch] = useState("");
    const [showSearch, setShowSearch] = useState(false);

    // Products
    const [products, setProducts] = useState(localProducts || []);
    const [productsLoading, setProductsLoading] = useState(true);

    // Cart
    const [cartItems, setCartItems] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem("cartItems")) || {};
        } catch {
            return {};
        }
    });

    // Separate Buy Now item
    const [directBuyItem, setDirectBuyItem] = useState(null);

    // Save token
    useEffect(() => {
        if (token) {
            localStorage.setItem("token", token);
        } else {
            localStorage.removeItem("token");
        }
    }, [token]);

    // Save cart
    useEffect(() => {
        localStorage.setItem("cartItems", JSON.stringify(cartItems));
    }, [cartItems]);

    // Fetch products
    const getProductData = async () => {
        setProductsLoading(true);

        try {
            const response = await fetch(`${backendUrl}/api/product/list`);
            const data = await response.json();

            if (data.success && Array.isArray(data.products)) {
                const combinedProducts = [
                    ...(localProducts || []),
                    ...data.products,
                ];

                const uniqueProducts = combinedProducts.filter(
                    (product, index, self) => {
                        const productId = String(
                            product._id || product.id || ""
                        );

                        return (
                            productId &&
                            index === self.findIndex(
                                (item) =>
                                    String(item._id || item.id || "") ===
                                    productId
                            )
                        );
                    }
                );

                setProducts(uniqueProducts);
            } else {
                console.error(
                    "Unable to fetch backend products:",
                    data.message
                );

                setProducts(localProducts || []);
            }
        } catch (error) {
            console.error("Product Fetch Error:", error);
            setProducts(localProducts || []);
        } finally {
            setProductsLoading(false);
        }
    };

    useEffect(() => {
        getProductData();
    }, []);

    // Add to cart
    const addToCart = (itemId, size) => {
        if (!itemId || !size) return false;

        setCartItems((previousCart) => {
            const updatedCart = { ...previousCart };

            if (!updatedCart[itemId]) {
                updatedCart[itemId] = {};
            }

            updatedCart[itemId] = {
                ...updatedCart[itemId],
                [size]: (updatedCart[itemId][size] || 0) + 1,
            };

            return updatedCart;
        });

        return true;
    };

    // Buy Now
    const buyNow = (itemId, size, quantity = 1) => {
        if (!itemId || !size) return false;

        setDirectBuyItem({
            itemId: String(itemId),
            size,
            quantity: Number(quantity) || 1,
        });

        navigate("/place-order");

        return true;
    };

    // Clear Buy Now item
    const clearDirectBuy = () => {
        setDirectBuyItem(null);
    };

    // Update cart quantity
    const updateQuantity = (itemId, size, quantity) => {
        setCartItems((previousCart) => {
            const updatedCart = { ...previousCart };

            if (!updatedCart[itemId]) return previousCart;

            const updatedSizes = { ...updatedCart[itemId] };

            if (Number(quantity) <= 0) {
                delete updatedSizes[size];
            } else {
                updatedSizes[size] = Number(quantity);
            }

            if (Object.keys(updatedSizes).length === 0) {
                delete updatedCart[itemId];
            } else {
                updatedCart[itemId] = updatedSizes;
            }

            return updatedCart;
        });
    };

    // Remove cart item
    const removeFromCart = (itemId, size) => {
        updateQuantity(itemId, size, 0);
    };

    // Clear normal cart
    const clearCart = () => {
        setCartItems({});
        localStorage.removeItem("cartItems");
    };

    // Cart count
    const getCartCount = () => {
        let totalCount = 0;

        for (const itemId in cartItems) {
            for (const size in cartItems[itemId]) {
                totalCount += Number(cartItems[itemId][size]) || 0;
            }
        }

        return totalCount;
    };

    // Cart amount
    const getCartAmount = () => {
        let totalAmount = 0;

        for (const itemId in cartItems) {
            const productData = products.find(
                (product) =>
                    String(product._id || product.id) === String(itemId)
            );

            if (!productData) continue;

            for (const size in cartItems[itemId]) {
                const quantity = Number(cartItems[itemId][size]) || 0;

                totalAmount += Number(productData.price) * quantity;
            }
        }

        return totalAmount;
    };

    const value = {
        products,
        productsLoading,
        getProductData,

        currency,
        delivery_fee,
        backendUrl,
        navigate,

        token,
        setToken,

        search,
        setSearch,
        showSearch,
        setShowSearch,

        cartItems,
        setCartItems,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,

        directBuyItem,
        buyNow,
        clearDirectBuy,

        getCartCount,
        getCartAmount,
    };

    return (
        <ShopContext.Provider value={value}>
            {children}
        </ShopContext.Provider>
    );
};

export default ShopContextProvider;
