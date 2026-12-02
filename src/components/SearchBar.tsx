
type Props = {
  keyword: string;
  category: string;
  sort: "asc" | "desc" | "";
  categories: string[];
  onKeywordChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onSortChange: (value: "asc" | "desc" | "") => void;
  onlyInStock: boolean;
  onOnlyInStockChange: (checked: boolean) => void;
};

export default function SearchBar({
  keyword,
  category,
  sort,
  categories,
  onKeywordChange,
  onCategoryChange,
  onSortChange,
  onlyInStock,
  onOnlyInStockChange,
}: Props) {
  return (
    <div className="search-bar">
      <input
        type="text"
        placeholder="Tìm kiếm sản phẩm..."
        value={keyword}
        onChange={(e) => onKeywordChange(e.target.value)}
      />

      <select
        value={category}
        onChange={(e) => onCategoryChange(e.target.value)}
      >
        <option value="">Tất cả danh mục</option>
        {categories.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </select>

      <select
        value={sort}
        onChange={(e) =>
          onSortChange(e.target.value as "asc" | "desc" | "")
        }
      >
        <option value="">Mặc định</option>
        <option value="asc">Giá tăng dần</option>
        <option value="desc">Giá giảm dần</option>
      </select>

      <label className="stock-checkbox">
        <input
          type="checkbox"
          checked={onlyInStock}
          onChange={(e) => onOnlyInStockChange(e.target.checked)}
        />
        <span>Chỉ hiện sản phẩm còn hàng</span>
      </label>
    </div>
  );
}
