
import React, { useContext, useMemo } from "react";
import { ShopContext } from "../context/ShopContext";
import Title from "./Title";
import ProductItem from "./ProductItem";

const BestSeller = () => {
  const { products, search } = useContext(ShopContext);

  const bestSeller = useMemo(() => {
    if (!products || products.length === 0) {
      return [];
    }

    // Get best-selling products
    let bestProducts = products.filter((item) => item.bestseller);

    // Apply search filter
    if (search.trim()) {
      const searchTerm = search.toLowerCase().trim();

      bestProducts = bestProducts.filter((item) => {
        return (
          item.name?.toLowerCase().includes(searchTerm) ||
          item.category?.toLowerCase().includes(searchTerm) ||
          item.subCategory?.toLowerCase().includes(searchTerm)
        );
      });
    }

    return bestProducts.slice(0, 5);
  }, [products, search]);

  return (
    <div className="my-10">
      <div className="text-center text-3xl py-8">
        <Title text1={"BEST"} text2={"SELLERS"} />

        <p className="w-3/4 m-auto text-xs sm:text-sm md:text-base text-gray-600">
          Lorem Ipsum is simply dummy text of the printing and typesetting
          industry. Lorem Ipsum has been the.
        </p>
      </div>

      {bestSeller.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 gap-y-6">
          {bestSeller.map((item) => (
            <ProductItem
              key={item._id}
              id={item._id}
              name={item.name}
              image={item.image}
              price={item.price}
            />
          ))}
        </div>
      ) : (
        <p className="text-center text-gray-500 py-10">
          {search.trim()
            ? "No matching best-selling products found."
            : "No best-selling products available right now."}
        </p>
      )}
    </div>
  );
};

export default BestSeller;
