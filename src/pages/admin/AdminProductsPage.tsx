import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import type { Product } from "../../data/products";
import type { Category } from "../../types/api";
import { getCategories, getProducts } from "../../services/productService";
import {
  createProduct,
  deleteProduct,
  updateProduct,
  type ProductInput,
} from "../../services/productService";
import { getErrorMessage } from "../../services/api";
import { formatPrice } from "../../utils/format";

const EMPTY: ProductInput = {
  name: "",
  price: 0,
  stock: 0,
  categoryId: 0,
  image: "",
  description: "",
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState<ProductInput>(EMPTY);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [prodPage, cats] = await Promise.all([
        getProducts({ limit: 100, page: 1 }),
        getCategories(),
      ]);
      setProducts(prodPage.items);
      setCategories(cats);
      setForm((prev) => ({
        ...prev,
        categoryId: prev.categoryId || cats[0]?.id || 0,
      }));
      setError("");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const resetForm = () => {
    setEditingId(null);
    setForm({
      ...EMPTY,
      categoryId: categories[0]?.id || 0,
    });
  };

  const handleEdit = (p: Product) => {
    setEditingId(p.id);
    setMessage("");
    setError("");
    const matchedCatId =
      p.categoryId ?? categories.find((c) => c.name === p.category)?.id ?? categories[0]?.id ?? 0;
    setForm({
      name: p.name,
      price: p.price,
      stock: p.stock,
      categoryId: matchedCatId,
      image: p.image ?? "",
      description: p.description ?? "",
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    setMessage("");
    try {
      if (editingId) {
        await updateProduct(editingId, form);
        setMessage("Đã cập nhật sản phẩm");
      } else {
        await createProduct(form);
        setMessage("Đã thêm sản phẩm");
      }
      resetForm();
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (p: Product) => {
    if (!confirm(`Xóa "${p.name}"?`)) return;
    setError("");
    setMessage("");
    try {
      await deleteProduct(p.id);
      if (editingId === p.id) {
        resetForm();
      }
      setMessage("Đã xóa sản phẩm");
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="container">
      <h2 className="section-title">Quản trị sản phẩm</h2>

      <form className="form" onSubmit={handleSubmit}>
        <h3>{editingId ? `Sửa sản phẩm #${editingId}` : "Thêm sản phẩm mới"}</h3>

        <label>
          Tên sản phẩm
          <input
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
        </label>

        <label>
          Giá (đ)
          <input
            type="number"
            min={0}
            value={form.price}
            onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
            required
          />
        </label>

        <label>
          Tồn kho
          <input
            type="number"
            min={0}
            value={form.stock}
            onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
            required
          />
        </label>

        <label>
          Danh mục
          <select
            value={form.categoryId}
            onChange={(e) => setForm({ ...form, categoryId: Number(e.target.value) })}
            required
          >
            <option value={0} disabled>
              Chọn danh mục
            </option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>

        <label>
          Ảnh (URL)
          <input
            type="text"
            value={form.image}
            onChange={(e) => setForm({ ...form, image: e.target.value })}
          />
        </label>

        <label>
          Mô tả
          <textarea
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </label>

        {message && <p className="success">{message}</p>}
        {error && <p className="error">{error}</p>}

        <div className="detail-actions">
          <button className="btn" type="submit" disabled={submitting}>
            {submitting
              ? "Đang lưu..."
              : editingId
              ? "Cập nhật sản phẩm"
              : "Thêm sản phẩm"}
          </button>
          {editingId && (
            <button type="button" className="btn" onClick={resetForm}>
              Hủy sửa
            </button>
          )}
        </div>
      </form>

      {loading ? (
        <p className="status">Đang tải danh sách sản phẩm...</p>
      ) : (
        <table className="cart-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Tên</th>
              <th>Danh mục</th>
              <th>Giá</th>
              <th>Tồn kho</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td>#{p.id}</td>
                <td>{p.name}</td>
                <td>{p.category}</td>
                <td>{formatPrice(p.price)}</td>
                <td>{p.stock}</td>
                <td>
                  <button type="button" className="link-btn" onClick={() => handleEdit(p)}>
                    Sửa
                  </button>{" "}
                  <button type="button" className="link-btn" onClick={() => handleDelete(p)}>
                    Xóa
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}