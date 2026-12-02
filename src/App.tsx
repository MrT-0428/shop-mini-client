
import { useState } from "react";

import Header from "./components/Header";
import Banner from "./components/Banner";
import CategoryList from "./components/CategoryList";
import ProductList from "./components/ProductList";
import SearchBar from "./components/SearchBar";
import Cart from "./components/Cart";
import Footer from "./components/Footer";

import { products } from "./data/products";
import {
  filterProducts,
  getCategories,
} from "./utils/product";

import {
  addToCart,
  updateQuantity,
  removeFromCart,
  countItems,
} from "./utils/cart";

import type { CartItem } from "./utils/cart";

import "./App.css";

function App() {
  // 1. Khởi tạo state
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const [keyword, setKeyword] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState<"asc" | "desc" | "">("");

  const [onlyInStock, setOnlyInStock] = useState(false);

  // 2. Lấy danh sách danh mục
  const categories = getCategories(products);

  // 3. Tìm kiếm, lọc và sắp xếp sản phẩm
  const filteredProducts = filterProducts(products, {
  keyword,
  category,
  sort: sort || undefined,
}).filter((product) => !onlyInStock || product.stock > 0);

  // 4. Các danh sách sản phẩm phụ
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

  // 5. Các hàm xử lý giỏ hàng
  const handleAdd = (product: (typeof products)[number]) => {
    setCart((prevCart) => addToCart(prevCart, product));
  };

  const handleUpdate = (productId: number, quantity: number) => {
    setCart((prevCart) =>
      updateQuantity(prevCart, productId, quantity)
    );
  };

  const handleRemove = (productId: number) => {
    setCart((prevCart) =>
      removeFromCart(prevCart, productId)
    );
  };

  // 6. Đếm số lượng sản phẩm trong giỏ
  const cartCount = countItems(cart);


  return (
    <>
      <Header
        cartCount={cartCount}
        onCartClick={() => setIsCartOpen(true)}
      />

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
        <ProductList
          title="Sản phẩm nổi bật"
          items={filteredProducts}
          onAdd={handleAdd}
        />

        <ProductList
          title="Giá dưới 300.000 đ"
          items={cheapProducts}
          onAdd={handleAdd}
        />

        <ProductList
          title="Đồ điện tử"
          items={electronics}
          onAdd={handleAdd}
        />

        <ProductList
          title="Sản phẩm sắp hết hàng"
          items={lowStockProducts}
          onAdd={handleAdd}
        />
      </main>

      <Footer />

      {isCartOpen && (
        <Cart
          items={cart}
          onUpdate={handleUpdate}
          onRemove={handleRemove}
          onClose={() => setIsCartOpen(false)}
          onClear={() => setCart([])}
        />
      )}
    </>
  );
}

export default App;
