import { useEffect, useState } from "react";
import api from "../api/axios";

export default function ExtrasPage() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const [extras, setExtras] = useState([]);
  const [form, setForm] = useState({
    item_name: "",
    quantity: "",
    price: "",
    date: "",
  });

  const fetchExtras = async () => {
    const res = await api.get("/extras");
    setExtras(res.data);
  };

  useEffect(() => {
    fetchExtras();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await api.post("/extras", {
        student_id: user.id,
        item_name: form.item_name,
        quantity: Number(form.quantity),
        price: Number(form.price),
        date: form.date,
      });

      setForm({
        item_name: "",
        quantity: "",
        price: "",
        date: "",
      });

      fetchExtras();
      alert("Extra item added");
    } catch (error) {
      alert(error.response?.data?.detail || "Failed to add extra item");
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>Extras</h1>
        <p>Add and manage extra items like tea, snacks and beverages.</p>
      </div>

      <form className="form-card" onSubmit={handleSubmit}>
        <h3>Add Extra Item</h3>
        <input
          placeholder="Item Name"
          value={form.item_name}
          onChange={(e) => setForm({ ...form, item_name: e.target.value })}
          required
        />
        <input
          placeholder="Quantity"
          value={form.quantity}
          onChange={(e) => setForm({ ...form, quantity: e.target.value })}
          required
        />
        <input
          placeholder="Price"
          value={form.price}
          onChange={(e) => setForm({ ...form, price: e.target.value })}
          required
        />
        <input
          type="date"
          value={form.date}
          onChange={(e) => setForm({ ...form, date: e.target.value })}
          required
        />
        <button type="submit">Add Extra</button>
      </form>

      <div className="table-card">
        <table className="modern-table">
          <thead>
            <tr>
              <th>Student ID</th>
              <th>Item</th>
              <th>Quantity</th>
              <th>Price</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {extras.map((item) => (
              <tr key={item.id}>
                <td>{item.student_id}</td>
                <td>{item.item_name}</td>
                <td>{item.quantity}</td>
                <td>₹{item.price}</td>
                <td>{item.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}