import { useEffect, useState } from "react";
import Banner from "../components/Banner";
import SearchBar from "../components/SearchBar";
import ProductList from "../components/ProductList";
import Pagination from "../components/Pagination";
import type { Category, ProductPage, ProductSort } from "../types/api";
import { getCategories, getProducts } from "../services/productService";
import { getErrorMessage } from "../services/api";

export default function HomePage() {
  const [data, setData] = useState<ProductPage | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [keyword, setKeyword] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [sort, setSort] = useState<ProductSort>("newest");
  const [page, setPage] = useState(1);
  const [onlyInStock, setOnlyInStock] = useState(false);

  // Tải danh mục một lần khi vào trang
  useEffect(() => {
    getCategories()
      .then(setCategories)
      .catch(() => setCategories([]));
  }, []);

  // Gọi API sản phẩm mỗi khi đổi bộ lọc hoặc trang (debounce 400ms)
  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => {
      getProducts({
        keyword: keyword || undefined,
        categoryId: categoryId ? Number(categoryId) : undefined,
        sort,
        page,
        limit: 8,
      })
        .then((res) => {
          setData(res);
          setError("");
        })
        .catch((err) => setError(getErrorMessage(err)))
        .finally(() => setLoading(false));
    }, 400);

    return () => clearTimeout(timer);
  }, [keyword, categoryId, sort, page]);

  // Quay về trang 1 khi thay đổi điều kiện lọc/sắp xếp
  const changeFilter = (fn: () => void) => {
    fn();
    setPage(1);
  };

  const visibleItems = data
    ? onlyInStock
      ? data.items.filter((p) => p.stock > 0)
      : data.items
    : [];

  // Khôi phục 2 nhóm sản phẩm từ giao diện cũ
  const cheapProducts = visibleItems.filter((p) => p.price < 300000);
  const lowStockProducts = visibleItems.filter((p) => p.stock >= 1 && p.stock <= 5);

  return (
    <>
      <Banner />

      <SearchBar
        keyword={keyword}
        categoryId={categoryId}
        sort={sort}
        categories={categories}
        onKeywordChange={(v) => changeFilter(() => setKeyword(v))}
        onCategoryChange={(v) => changeFilter(() => setCategoryId(v))}
        onSortChange={(v) => changeFilter(() => setSort(v))}
        onlyInStock={onlyInStock}
        onOnlyInStockChange={setOnlyInStock}
      />

      <main>
        {error && <p className="container status error">{error}</p>}
        {loading && !data && <p className="container status">Đang tải sản phẩm...</p>}
        {data && (
          <div className={loading ? "loading-fade" : ""}>
            <ProductList title="Sản phẩm" items={visibleItems} />
            <Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} />

            {cheapProducts.length > 0 && (
              <ProductList title="Giá dưới 300.000 đ" items={cheapProducts} />
            )}

            {lowStockProducts.length > 0 && (
              <ProductList title="Sản phẩm sắp hết hàng" items={lowStockProducts} />
            )}
          </div>
        )}
      </main>
    </>
  );
}