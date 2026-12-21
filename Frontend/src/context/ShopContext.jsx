
import { createContext, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

// Import your existing frontend products
import { products as localProducts } from "../assets/assets";

export const ShopContext = createContext();

const ShopContextProvider = (props) => {
    const currency = "₹";
    const delivery_fee = 10;

    // Combined product list
    const [products, setProducts] = useState(localProducts);

    const [search, setSearch] = useState("");
    const [showSearch, setShowSearch] = useState(false);
    const [cartItems, setCartItems] = useState({});

    const navigate = useNavigate();

    const backendUrl = (
        import.meta.env.VITE_BACKEND_URL || "http://localhost:4000"
    ).replace(/\/$/, "");

    // Fetch products added through Admin Panel
    const getProductData = async () => {
        try {
            const response = await fetch(
                `${backendUrl}/api/product/list`
            );

            if (!response.ok) {
                throw new Error("Failed to fetch products");
            }

            const data = await response.json();

            if (data.success) {
                const adminProducts = data.products || [];

                // Combine frontend products and admin products
                // Avoid duplicates if IDs match
                const combinedProducts = [
                    ...localProducts,
                    ...adminProducts.filter(
                        (adminProduct) =>
                            !localProducts.some(
                                (localProduct) =>
                                    localProduct._id === adminProduct._id
                            )
                    ),
                ];

                setProducts(combinedProducts);
            } else {
                toast.error(
                    data.message || "Unable to load admin products"
                );
            }
        } catch (error) {
            console.error("Product fetching error:", error);
            toast.error("Unable to connect to the server");
            
            // Keep old frontend products available
            setProducts(localProducts);
        }
    };

    // Fetch products when website loads
    useEffect(() => {
        getProductData();
    }, []);

    // Add product to cart
    const addToCart = async (itemId, size) => {
        if (!size) {
            toast.error("Select Product Size");
            return;
        }

        const cartData = structuredClone(cartItems);

        if (cartData[itemId]) {
            if (cartData[itemId][size]) {
                cartData[itemId][size] += 1;
            } else {
                cartData[itemId][size] = 1;
            }
        } else {
            cartData[itemId] = {};
            cartData[itemId][size] = 1;
        }

        setCartItems(cartData);
    };

    // Get cart count
    const getCartCount = () => {
        let totalCount = 0;

        for (const items in cartItems) {
            for (const size in cartItems[items]) {
                if (cartItems[items][size] > 0) {
                    totalCount += cartItems[items][size];
                }
            }
        }

        return totalCount;
    };

    // Update cart quantity
    const updateQuantity = async (itemId, size, quantity) => {
        const cartData = structuredClone(cartItems);

        if (cartData[itemId]?.[size] !== undefined) {
            if (quantity <= 0) {
                delete cartData[itemId][size];

                if (Object.keys(cartData[itemId]).length === 0) {
                    delete cartData[itemId];
                }
            } else {
                cartData[itemId][size] = quantity;
            }

            setCartItems(cartData);
        }
    };

    // Calculate cart total
    const getCartAmount = () => {
        let totalAmount = 0;

        for (const itemId in cartItems) {
            const itemInfo = products.find(
                (product) => product._id === itemId
            );

            if (!itemInfo) continue;

            for (const size in cartItems[itemId]) {
                const quantity = cartItems[itemId][size];

                if (quantity > 0) {
                    totalAmount += itemInfo.price * quantity;
                }
            }
        }

        return totalAmount;
    };

    // Clear cart after successful order
    const clearCart = () => {
        setCartItems({});
    };

    const value = {
        products,
        currency,
        delivery_fee,
        search,
        setSearch,
        showSearch,
        setShowSearch,
        cartItems,
        setCartItems,
        addToCart,
        getCartCount,
        updateQuantity,
        getCartAmount,
        clearCart,
        backendUrl,
        navigate,
        getProductData,
    };

    return (
        <ShopContext.Provider value={value}>
            {props.children}
        </ShopContext.Provider>
    );
};

export default ShopContextProvider;
