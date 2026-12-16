import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import Banner from "../components/Banner";
import SearchBar from "../components/SearchBar";
import ProductList from "../components/ProductList";
import Pagination from "../components/Pagination";
import type { Category, ProductPage, ProductSort } from "../types/api";
import { getCategories, getProducts } from "../services/productService";
import { getErrorMessage } from "../services/api";

export default function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams();

  // Đọc các tham số lọc và phân trang trực tiếp từ URL
  const keyword = searchParams.get("keyword") ?? "";
  const categoryId = searchParams.get("categoryId") ?? "";
  const sortParam = searchParams.get("sort");
  const sort: ProductSort =
    sortParam === "price_asc" || sortParam === "price_desc" ? sortParam : "newest";
  const page = Math.max(1, Number(searchParams.get("page")) || 1);

  // State trung gian cho ô nhập tìm kiếm để debounce mượt khi gõ
  const [keywordInput, setKeywordInput] = useState(keyword);
  const [onlyInStock, setOnlyInStock] = useState(false);

  const [data, setData] = useState<ProductPage | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Đồng bộ lại ô nhập nếu URL thay đổi từ bên ngoài (vd: bấm nút Back/Forward trình duyệt)
  useEffect(() => {
    setKeywordInput(keyword);
  }, [keyword]);

  // Tải danh mục một lần khi vào trang
  useEffect(() => {
    getCategories()
      .then(setCategories)
      .catch(() => setCategories([]));
  }, []);

  // Debounce 400ms khi gõ từ khóa rồi mới cập nhật lên URL và reset về trang 1
  useEffect(() => {
    if (keywordInput === keyword) return;
    const timer = setTimeout(() => {
      updateParams({ keyword: keywordInput.trim(), page: "1" });
    }, 400);

    return () => clearTimeout(timer);
  }, [keywordInput]);

  // Hàm cập nhật query params trên URL, bỏ qua các giá trị mặc định để URL gọn
  const updateParams = (updates: Record<string, string>) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      const isDefault =
        !value ||
        (key === "page" && value === "1") ||
        (key === "sort" && value === "newest");
      if (isDefault) {
        next.delete(key);
      } else {
        next.set(key, value);
      }
    });
    setSearchParams(next);
  };

  // Gọi API sản phẩm mỗi khi URL params thay đổi
  useEffect(() => {
    setLoading(true);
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
  }, [keyword, categoryId, sort, page]);

  const visibleItems = data
    ? onlyInStock
      ? data.items.filter((p) => p.stock > 0)
      : data.items
    : [];

  const cheapProducts = visibleItems.filter((p) => p.price < 300000);
  const lowStockProducts = visibleItems.filter((p) => p.stock >= 1 && p.stock <= 5);

  return (
    <>
      <Banner />

      <SearchBar
        keyword={keywordInput}
        categoryId={categoryId}
        sort={sort}
        categories={categories}
        onKeywordChange={setKeywordInput}
        onCategoryChange={(v) => updateParams({ categoryId: v, page: "1" })}
        onSortChange={(v) => updateParams({ sort: v, page: "1" })}
        onlyInStock={onlyInStock}
        onOnlyInStockChange={setOnlyInStock}
      />

      <main>
        {error && <p className="container status error">{error}</p>}
        {loading && !data && <p className="container status">Đang tải sản phẩm...</p>}
        {data && (
          <div className={loading ? "loading-fade" : ""}>
            <ProductList title="Sản phẩm" items={visibleItems} />
            <Pagination
              page={data.page}
              totalPages={data.totalPages}
              onChange={(p) => updateParams({ page: String(p) })}
            />

            {cheapProducts.length > 0 && (
              <ProductList title="Giá dưới 300.000 đ" items={cheapProducts} />
            )}

            <ProductList title="Sản phẩm sắp hết hàng" items={lowStockProducts} />
          </div>
        )}
      </main>
    </>
  );
}