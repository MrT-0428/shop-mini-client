import type { Category, ProductSort } from "../types/api";

type Props = {
  keyword: string;
  categoryId: string;
  sort: ProductSort;
  categories: Category[];
  onKeywordChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onSortChange: (value: ProductSort) => void;
  // Giữ lại tùy chọn lọc còn hàng từ giao diện cũ của bạn
  onlyInStock?: boolean;
  onOnlyInStockChange?: (checked: boolean) => void;
};

export default function SearchBar({
  keyword,
  categoryId,
  sort,
  categories,
  onKeywordChange,
  onCategoryChange,
  onSortChange,
  onlyInStock = false,
  onOnlyInStockChange,
}: Props) {
  return (
    <div className="container search-bar">
      <input
        type="text"
        placeholder="Tìm kiếm sản phẩm..."
        value={keyword}
        onChange={(e) => onKeywordChange(e.target.value)}
      />

      <select
        value={categoryId}
        onChange={(e) => onCategoryChange(e.target.value)}
      >
        <option value="">Tất cả danh mục</option>
        {/* Danh mục từ API là đối tượng { id, name } */}
        {categories.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </select>

      <select
        value={sort}
        onChange={(e) => onSortChange(e.target.value as ProductSort)}
      >
        <option value="newest">Mới nhất</option>
        <option value="price_asc">Giá tăng dần</option>
        <option value="price_desc">Giá giảm dần</option>
      </select>

      {onOnlyInStockChange && (
        <label className="stock-checkbox">
          <input
            type="checkbox"
            checked={onlyInStock}
            onChange={(e) => onOnlyInStockChange(e.target.checked)}
          />
          <span>Chỉ hiện sản phẩm còn hàng</span>
        </label>
      )}
    </div>
  );
}
