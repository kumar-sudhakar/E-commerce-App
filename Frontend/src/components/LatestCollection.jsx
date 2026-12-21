
import React, { useContext, useMemo } from "react";
import { ShopContext } from "../context/ShopContext";
import Title from "./Title";
import ProductItem from "./ProductItem";

const LatestCollection = () => {
  const { products } = useContext(ShopContext);

  // Show the latest 10 products
  const latestProducts = useMemo(() => {
    if (!products || products.length === 0) {
      return [];
    }

    return [...products]
      .sort((a, b) => {
        return new Date(b.date || 0) - new Date(a.date || 0);
      })
      .slice(0, 10);
  }, [products]);

  return (
    <section className="my-10">
      {/* Heading */}
      <div className="text-center py-8">
        <Title text1={"LATEST"} text2={"COLLECTION"} />

        <p className="w-3/4 m-auto text-xs sm:text-sm md:text-base text-gray-600">
          Discover our latest collection of stylish and comfortable fashion
          products. Find your perfect style with Forever.
        </p>
      </div>

      {/* Products */}
      {latestProducts.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 gap-y-6">
          {latestProducts.map((item) => (
            <ProductItem
              key={item._id}
              id={item._id}
              image={item.image}
              name={item.name}
              price={item.price}
            />
          ))}
        </div>
      ) : (
        <p className="text-center text-gray-500 py-10">
          No products available right now.
        </p>
      )}
    </section>
  );
};

export default LatestCollection;
