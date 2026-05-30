import { useEffect, useMemo, useState } from "react";
import api from "../api/axios";


export default function InventoryPage() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({
    item_name: "",
    category: "",
    quantity: "",
    unit: "",
    price_per_unit: "",
    low_stock_limit: "",
  });
  const [editingId, setEditingId] = useState(null);

  const user = JSON.parse(localStorage.getItem("user") || "{}");

if (user.role !== "admin") {
  return (
    <div className="page">
      <div className="page-header">
        <h1>Access Denied</h1>
        <p>Only admin can access inventory.</p>
      </div>
    </div>
  );
}

  const fetchItems = async () => {
    try {
      const res = await api.get("/inventory");
      setItems(res.data || []);
    } catch (error) {
      alert(error.response?.data?.detail || "Failed to load inventory");
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const resetForm = () => {
    setForm({
      item_name: "",
      category: "",
      quantity: "",
      unit: "",
      price_per_unit: "",
      low_stock_limit: "",
    });
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      item_name: form.item_name,
      category: form.category,
      quantity: Number(form.quantity),
      unit: form.unit,
      price_per_unit: Number(form.price_per_unit),
      low_stock_limit: Number(form.low_stock_limit),
    };

    try {
      if (editingId) {
        await api.put(`/inventory/${editingId}`, payload);
        alert("Item updated successfully");
      } else {
        await api.post("/inventory", payload);
        alert("Item added successfully");
      }

      resetForm();
      fetchItems();
    } catch (error) {
      alert(error.response?.data?.detail || "Failed to save inventory item");
    }
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setForm({
      item_name: item.item_name || "",
      category: item.category || "",
      quantity: item.quantity ?? "",
      unit: item.unit || "",
      price_per_unit: item.price_per_unit ?? "",
      low_stock_limit: item.low_stock_limit ?? "",
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm("Delete this inventory item?");
    if (!confirmDelete) return;

    try {
      await api.delete(`/inventory/${id}`);
      alert("Item deleted successfully");
      fetchItems();
    } catch (error) {
      alert(error.response?.data?.detail || "Failed to delete item");
    }
  };

  const handleQuickStockUpdate = async (id, change) => {
    try {
      await api.patch(`/inventory/stock/${id}`, { change });
      fetchItems();
    } catch (error) {
      alert(error.response?.data?.detail || "Failed to update stock");
    }
  };

  const getStockStatus = (item) => {
    const quantity = Number(item.quantity || 0);
    const limit = Number(item.low_stock_limit || 0);

    if (quantity <= 0) {
      return { label: "Out of Stock", className: "danger" };
    }
    if (quantity <= limit) {
      return { label: "Low Stock", className: "warning" };
    }
    return { label: "In Stock", className: "success" };
  };

  const summary = useMemo(() => {
    const totalItems = items.length;
    const lowStock = items.filter(
      (item) =>
        Number(item.quantity || 0) > 0 &&
        Number(item.quantity || 0) <= Number(item.low_stock_limit || 0)
    ).length;
    const outOfStock = items.filter(
      (item) => Number(item.quantity || 0) <= 0
    ).length;
    const totalValue = items.reduce(
      (sum, item) =>
        sum +
        Number(item.quantity || 0) * Number(item.price_per_unit || 0),
      0
    );

    return { totalItems, lowStock, outOfStock, totalValue };
  }, [items]);

  return (
    <div className="page">
      <div className="page-header premium-page-header">
        <div>
          <h1>Inventory Management</h1>
          <p>Track stock, manage supplies, and keep refill alerts under control.</p>
        </div>
        <div className="menu-header-chip">📦 Inventory Panel</div>
      </div>

      <div className="inventory-summary-grid">
        <div className="inventory-summary-card">
          <span>Total Items</span>
          <strong>{summary.totalItems}</strong>
        </div>

        <div className="inventory-summary-card">
          <span>Low Stock</span>
          <strong>{summary.lowStock}</strong>
        </div>

        <div className="inventory-summary-card">
          <span>Out of Stock</span>
          <strong>{summary.outOfStock}</strong>
        </div>

        <div className="inventory-summary-card">
          <span>Total Stock Value</span>
          <strong>₹{summary.totalValue.toFixed(2)}</strong>
        </div>
      </div>

      <form className="premium-menu-form" onSubmit={handleSubmit}>
        <div className="premium-form-top">
          <div>
            <h3>{editingId ? "Edit Inventory Item" : "Add Inventory Item"}</h3>
            <p>
              {editingId
                ? "Update stock details for the selected item."
                : "Add a new stock item with quantity, unit, and alert limit."}
            </p>
          </div>
          <div className="premium-form-badge">
            {editingId ? "Edit Mode" : "New Item"}
          </div>
        </div>

        <div className="premium-form-grid">
          <div className="input-group">
            <label>Item Name</label>
            <input
              type="text"
              placeholder="e.g. Rice"
              value={form.item_name}
              onChange={(e) => setForm({ ...form, item_name: e.target.value })}
              required
            />
          </div>

          <div className="input-group">
            <label>Category</label>
            <input
              type="text"
              placeholder="e.g. Grocery"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              required
            />
          </div>

          <div className="input-group">
            <label>Quantity</label>
            <input
              type="number"
              placeholder="Enter quantity"
              value={form.quantity}
              onChange={(e) => setForm({ ...form, quantity: e.target.value })}
              required
            />
          </div>

          <div className="input-group">
            <label>Unit</label>
            <input
              type="text"
              placeholder="e.g. kg, litre, packet"
              value={form.unit}
              onChange={(e) => setForm({ ...form, unit: e.target.value })}
              required
            />
          </div>

          <div className="input-group">
            <label>Price Per Unit</label>
            <input
              type="number"
              placeholder="Enter price"
              value={form.price_per_unit}
              onChange={(e) =>
                setForm({ ...form, price_per_unit: e.target.value })
              }
              required
            />
          </div>

          <div className="input-group">
            <label>Low Stock Limit</label>
            <input
              type="number"
              placeholder="Minimum quantity alert"
              value={form.low_stock_limit}
              onChange={(e) =>
                setForm({ ...form, low_stock_limit: e.target.value })
              }
              required
            />
          </div>
        </div>

        <div className="menu-form-actions">
          <button type="submit">
            {editingId ? "Update Item" : "Add Item"}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inventory-cancel-btn"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="premium-weekly-section">
        <div className="section-head-row">
          <h2>Inventory Items</h2>
          <span className="menu-count-badge">{items.length} Items</span>
        </div>

        {items.length === 0 ? (
          <div className="inventory-empty-box">
            <h3>No inventory items found</h3>
            <p>Add your first stock item to start managing inventory.</p>
          </div>
        ) : (
          <div className="inventory-card-grid">
            {items.map((item) => {
              const status = getStockStatus(item);

              return (
                <div key={item.id} className="inventory-professional-card">
                  <div className="inventory-card-header">
                    <div className="inventory-card-title-wrap">
                      <div className="inventory-icon-badge">📦</div>
                      <div>
                        <h3>{item.item_name}</h3>
                        <p>{item.category}</p>
                      </div>
                    </div>

                    <span className={`inventory-status-badge ${status.className}`}>
                      {status.label}
                    </span>
                  </div>

                  <div className="inventory-metric-grid">
                    <div className="inventory-metric-box">
                      <span>Quantity</span>
                      <strong>
                        {item.quantity} {item.unit}
                      </strong>
                    </div>

                    <div className="inventory-metric-box">
                      <span>Price / Unit</span>
                      <strong>₹{item.price_per_unit}</strong>
                    </div>

                    <div className="inventory-metric-box">
                      <span>Low Stock Limit</span>
                      <strong>
                        {item.low_stock_limit} {item.unit}
                      </strong>
                    </div>

                    <div className="inventory-metric-box">
                      <span>Total Value</span>
                      <strong>
                        ₹
                        {(
                          Number(item.quantity || 0) *
                          Number(item.price_per_unit || 0)
                        ).toFixed(2)}
                      </strong>
                    </div>
                  </div>

                  <div className="inventory-stock-controls">
                    <button
                      type="button"
                      className="inventory-minus-btn"
                      onClick={() => handleQuickStockUpdate(item.id, -1)}
                    >
                      -1
                    </button>

                    <button
                      type="button"
                      className="inventory-plus-btn"
                      onClick={() => handleQuickStockUpdate(item.id, 1)}
                    >
                      +1
                    </button>

                    <button
                      type="button"
                      className="inventory-edit-btn"
                      onClick={() => handleEdit(item)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      className="inventory-delete-btn"
                      onClick={() => handleDelete(item.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}