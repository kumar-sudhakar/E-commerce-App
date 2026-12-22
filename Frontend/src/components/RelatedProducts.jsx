
import React, { useContext } from "react";
import { ShopContext } from "../context/ShopContext";
import Title from "./Title";
import ProductItem from "./ProductItem";

const RelatedProducts = ({
    category,
    subCategory,
    currentProductId,
}) => {
    const { products } = useContext(ShopContext);

    const related = products.filter((item) => {
        const itemId = item._id || item.id;

        return (
            itemId &&
            String(itemId) !== String(currentProductId) &&
            item.category === category &&
            item.subCategory === subCategory
        );
    }).slice(0, 5);

    return (
        <div className="my-24">
            <div className="text-center text-3xl py-2">
                <Title text1="RELATED" text2="PRODUCTS" />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 gap-y-6">
                {related.map((item) => (
                    <ProductItem
                        key={item._id || item.id}
                        id={item._id || item.id}
                        name={item.name}
                        price={item.price}
                        image={item.image}
                    />
                ))}
            </div>

            {related.length === 0 && (
                <p className="text-center text-gray-500 mt-8">
                    No related products found.
                </p>
            )}
        </div>
    );
};

export default RelatedProducts;
