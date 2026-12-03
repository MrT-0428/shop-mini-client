import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import type { Product } from "../data/products";
import { getProducts } from "../services/productService";
import ProductList from "../components/ProductList";

export default function CategoryPage() {
  const { name } = useParams();
  const decodedName = decodeURIComponent(name || "");

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    getProducts()
      .then((all) =>
        setProducts(all.filter((p) => p.category === decodedName))
      )
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, [decodedName]);

  if (loading) {
    return <p className="container status">Đang tải sản phẩm...</p>;
  }

  if (error) {
    return <p className="container status error">{error}</p>;
  }

  return (
    <main>
      <div className="container" style={{ marginBottom: "16px" }}>
        <Link to="/">← Về trang chủ</Link>
      </div>
      <ProductList title={`Danh mục: ${decodedName}`} items={products} />
    </main>
  );
}