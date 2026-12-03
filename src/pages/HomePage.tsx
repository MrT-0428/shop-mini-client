import { useEffect, useState } from "react";
import Banner from "../components/Banner";
import CategoryList from "../components/CategoryList";
import SearchBar from "../components/SearchBar";
import ProductList from "../components/ProductList";
import type { Product } from "../data/products";
import { getProducts } from "../services/productService";
import { filterProducts, getCategories } from "../utils/product";
import type { SortOrder } from "../utils/product";

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [keyword, setKeyword] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState<SortOrder | "">("");
  const [onlyInStock, setOnlyInStock] = useState(false);

  useEffect(() => {
    getProducts()
      .then((data) => setProducts(data))
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <p className="container status">Đang tải sản phẩm...</p>;
  }

  if (error) {
    return <p className="container status error">{error}</p>;
  }

  const categories = getCategories(products);

  const filteredProducts = filterProducts(products, {
    keyword,
    category: category || undefined,
    sort: sort || undefined,
  }).filter((product) => !onlyInStock || product.stock > 0);

  const cheapProducts = filterProducts(filteredProducts, {
    maxPrice: 300000,
    sort: sort || undefined,
  });

  const electronics = filteredProducts.filter(
    (p) => p.category === "Điện tử"
  );

  const lowStockProducts = filteredProducts.filter(
    (p) => p.stock >= 1 && p.stock <= 5
  );

  return (
    <>
      <Banner />

      <CategoryList categories={categories} />

      <SearchBar
        keyword={keyword}
        category={category}
        sort={sort}
        categories={categories}
        onKeywordChange={setKeyword}
        onCategoryChange={setCategory}
        onSortChange={setSort}
        onlyInStock={onlyInStock}
        onOnlyInStockChange={setOnlyInStock}
      />

      <main>
        <ProductList title="Sản phẩm nổi bật" items={filteredProducts} />
        <ProductList title="Giá dưới 300.000 đ" items={cheapProducts} />
        <ProductList title="Đồ điện tử" items={electronics} />
        <ProductList title="Sản phẩm sắp hết hàng" items={lowStockProducts} />
      </main>
    </>
  );
}