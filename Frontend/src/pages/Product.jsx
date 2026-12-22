
import React, { useContext, useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import { ShopContext } from "../context/ShopContext";
import { assets } from "../assets/assets";
import RelatedProducts from "../components/RelatedProducts";

const Product = () => {
    const { productId } = useParams();
    const navigate = useNavigate();

    const {
        products,
        productsLoading,
        currency,
        addToCart,
        buyNow,
    } = useContext(ShopContext);

    const [size, setSize] = useState("");
    const [image, setImage] = useState("");

    // Find product using URL ID
    const productData = products.find(
        (item) =>
            String(item._id || item.id) === String(productId)
    );

    // Debugging logs
    console.log("Product component rendered");
    console.log("Product ID:", productId);
    console.log("Products:", products);
    console.log("Found product:", productData);

    // Reset image and size when product changes
    useEffect(() => {
        setSize("");

        if (!productData) {
            setImage("");
            return;
        }

        const images = Array.isArray(productData.image)
            ? productData.image
            : [productData.image];

        setImage(images[0] || "");
    }, [productId, products]);

    // Scroll to top when product changes
    useEffect(() => {
        window.scrollTo({
            top: 0,
            behavior: "instant",
        });
    }, [productId]);

    // Add to cart
    const handleAddToCart = () => {
        if (!size) {
            toast.warning("Please select a size first");
            return;
        }

        const itemId = productData._id || productData.id;

        const added = addToCart(itemId, size);

        if (added) {
            toast.success("Product added to cart successfully!");
        }
    };

    // Buy now
    const handleBuyNow = () => {
        if (!size) {
            toast.warning("Please select a size first");
            return;
        }

        if (typeof buyNow !== "function") {
            toast.error("Buy Now is not available");
            return;
        }

        const itemId = productData._id || productData.id;

        buyNow(itemId, size, 1);
    };

    // Loading
    if (productsLoading) {
        return (
            <div className="py-20 text-center">
                Loading products...
            </div>
        );
    }

    // Product not found
    if (!productData) {
        return (
            <div className="py-20 text-center">
                <p className="text-gray-500 text-lg">
                    Product not found.
                </p>

                <button
                    onClick={() => navigate("/collection")}
                    className="bg-black text-white px-6 py-2 mt-4"
                >
                    Browse Products
                </button>
            </div>
        );
    }

    const productImages = Array.isArray(productData.image)
        ? productData.image
        : [productData.image];

    return (
        <div className="border-t-2 pt-10">

            {/* Product Details */}

            <div className="flex gap-12 flex-col sm:flex-row">

                {/* Product Images */}

                <div className="flex-1 flex flex-col-reverse gap-3 sm:flex-row">

                    <div className="flex sm:flex-col overflow-x-auto sm:overflow-y-scroll justify-between sm:justify-normal sm:w-[18.7%] w-full">

                        {productImages.map((item, index) => (
                            <img
                                onClick={() => setImage(item)}
                                src={item}
                                key={index}
                                alt={productData.name}
                                className="w-[24%] sm:w-full sm:mb-3 flex-shrink-0 cursor-pointer"
                            />
                        ))}

                    </div>

                    <div className="w-full sm:w-[80%]">

                        <img
                            className="w-full h-auto"
                            src={image || productImages[0]}
                            alt={productData.name}
                        />

                    </div>

                </div>

                {/* Product Information */}

                <div className="flex-1">

                    <h1 className="font-medium text-2xl mt-2">
                        {productData.name}
                    </h1>

                    <div className="flex items-center gap-1 mt-2">

                        {[1, 2, 3, 4].map((item) => (
                            <img
                                src={assets.star_icon}
                                alt=""
                                className="w-3 h-3"
                                key={item}
                            />
                        ))}

                        <img
                            src={assets.star_dull_icon}
                            alt=""
                            className="w-3 h-3"
                        />

                        <p className="pl-2">(122)</p>

                    </div>

                    <p className="mt-5 text-3xl font-medium">
                        {currency}{productData.price}
                    </p>

                    <p className="mt-5 text-gray-500 md:w-4/5">
                        {productData.description}
                    </p>

                    {/* Size Selection */}

                    <div className="flex flex-col gap-4 my-8">

                        <p>Select Size</p>

                        <div className="flex gap-2 flex-wrap">

                            {(productData.sizes || []).map((item, index) => (
                                <button
                                    type="button"
                                    onClick={() => setSize(item)}
                                    className={`border py-2 px-4 ${
                                        item === size
                                            ? "border-orange-500 bg-orange-50"
                                            : "bg-gray-100"
                                    }`}
                                    key={index}
                                >
                                    {item}
                                </button>
                            ))}

                        </div>

                    </div>

                    {/* Buttons */}

                    <div className="flex flex-col sm:flex-row gap-3">

                        <button
                            type="button"
                            onClick={handleAddToCart}
                            className="bg-black text-white px-8 py-3 text-sm hover:bg-gray-800 transition"
                        >
                            ADD TO CART
                        </button>

                        <button
                            type="button"
                            onClick={handleBuyNow}
                            className="border border-black text-black px-8 py-3 text-sm hover:bg-black hover:text-white transition"
                        >
                            BUY NOW
                        </button>

                    </div>

                    <hr className="mt-8 sm:w-4/5" />

                    <div className="text-sm text-gray-500 mt-5 flex flex-col gap-1">
                        <p>100% Original product.</p>
                        <p>Cash on delivery is available on this product.</p>
                        <p>Easy return and exchange policy within 7 days.</p>
                    </div>

                </div>

            </div>

            {/* Description */}

            <div className="mt-20">

                <div className="flex">

                    <b className="border px-5 py-3 text-sm">
                        Description
                    </b>

                    <p className="border px-5 py-3 text-sm">
                        Reviews (122)
                    </p>

                </div>

                <div className="flex flex-col gap-4 border px-6 py-6 text-sm text-gray-500">

                    <p>{productData.description}</p>

                    <p>
                        Each product is carefully selected to offer quality,
                        comfort, and style.
                    </p>

                </div>

            </div>

            {/* Related Products */}

            <RelatedProducts
                category={productData.category}
                subCategory={productData.subCategory}
                currentProductId={productData._id || productData.id}
            />

        </div>
    );
};

export default Product;
