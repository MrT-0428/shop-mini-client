import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import type { Product } from "../data/products";
import { getCategories, getProductById, getProducts } from "../services/productService";
import { getErrorMessage } from "../services/api";
import { formatPrice } from "../utils/format";
import { useCart } from "../hooks/useCart";
import ProductList from "../components/ProductList";

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { add } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setLoading(true);
    setQuantity(1);
    setRelatedProducts([]);

    getProductById(Number(id))
      .then(async (found) => {
        setProduct(found);
        setError("");

        // Lấy categoryId trực tiếp từ sản phẩm (hoặc tìm theo tên danh mục nếu API chưa trả categoryId)
        let catId = found.categoryId;
        if (!catId && found.category) {
          const cats = await getCategories().catch(() => []);
          catId = cats.find((c) => c.name === found.category)?.id;
        }

        if (catId) {
          const pageRes = await getProducts({ categoryId: catId, limit: 4 });
          const related = pageRes.items
            .filter((p) => p.id !== found.id)
            .slice(0, 3);
          setRelatedProducts(related);
        }
      })
      .catch((err) => {
        setProduct(null);
        setError(getErrorMessage(err));
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <p className="container status">Đang tải chi tiết sản phẩm...</p>;
  }

  if (error || !product) {
    return (
      <div className="container status">
        <p className="error">{error || "Không tìm thấy sản phẩm."}</p>
        <Link to="/">← Về trang chủ</Link>
      </div>
    );
  }

  const handleBuy = () => {
    add(product, quantity);
    navigate("/cart");
  };

  return (
    <main>
      <div className="container detail">
        <img
          src={product.image || "https://placehold.co/400x300?text=ShopMini"}
          alt={product.name}
        />

        <div className="detail-info">
          <Link
            to={`/?categoryId=${product.categoryId ?? ""}`}
            className="product-category category-link"
          >
            {product.category}
          </Link>

          <h1>{product.name}</h1>

          <p className="product-price detail-price">
            {formatPrice(product.price)}
          </p>

          {product.description && <p>{product.description}</p>}
          <p>Còn lại: {product.stock} sản phẩm</p>

          {product.stock > 0 ? (
            <div className="detail-actions">
              <input
                type="number"
                min={1}
                max={product.stock}
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
              />
              <button className="btn" onClick={handleBuy}>
                Mua ngay
              </button>
            </div>
          ) : (
            <span className="badge-out">Hết hàng</span>
          )}
        </div>
      </div>

      {relatedProducts.length > 0 && (
        <ProductList title="Sản phẩm cùng danh mục" items={relatedProducts} />
      )}
    </main>
  );
}