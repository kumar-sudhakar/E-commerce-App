
import React, { useContext, useMemo } from "react";
import { ShopContext } from "../context/ShopContext";
import Title from "./Title";
import ProductItem from "./ProductItem";

const LatestCollection = () => {
  const { products, search } = useContext(ShopContext);

  const latestProducts = useMemo(() => {
    if (!products || products.length === 0) {
      return [];
    }

    // Sort products by latest date
    const sortedProducts = [...products].sort((a, b) => {
      return new Date(b.date || 0) - new Date(a.date || 0);
    });

    // Show latest 10 products when search is empty
    if (!search.trim()) {
      return sortedProducts.slice(0, 10);
    }

    // Filter products by search text
    const searchTerm = search.toLowerCase().trim();

    return sortedProducts
      .filter((item) => {
        return (
          item.name?.toLowerCase().includes(searchTerm) ||
          item.category?.toLowerCase().includes(searchTerm) ||
          item.subCategory?.toLowerCase().includes(searchTerm)
        );
      })
      .slice(0, 10);
  }, [products, search]);

  return (
    <section className="my-10">
      <div className="text-center py-8">
        <Title text1={"LATEST"} text2={"COLLECTION"} />

        <p className="w-3/4 m-auto text-xs sm:text-sm md:text-base text-gray-600">
          Discover our latest collection of stylish and comfortable fashion
          products. Find your perfect style with Forever.
        </p>
      </div>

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
          {search.trim()
            ? `No products found for "${search}".`
            : "No products available right now."}
        </p>
      )}
    </section>
  );
};

export default LatestCollection;
