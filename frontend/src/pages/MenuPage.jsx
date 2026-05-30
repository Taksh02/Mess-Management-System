import { useEffect, useMemo, useState } from "react";
import api from "../api/axios";

export default function MenuPage() {
  const [menu, setMenu] = useState([]);
  const [todayMenu, setTodayMenu] = useState(null);
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    menu_date: "",
    breakfast: "",
    lunch: "",
    dinner: "",
    breakfast_price: "",
    lunch_price: "",
    dinner_price: "",
  });

  const [weekForm, setWeekForm] = useState([
    { menu_date: "", breakfast: "", lunch: "", dinner: "", breakfast_price: "", lunch_price: "", dinner_price: "" },
    { menu_date: "", breakfast: "", lunch: "", dinner: "", breakfast_price: "", lunch_price: "", dinner_price: "" },
    { menu_date: "", breakfast: "", lunch: "", dinner: "", breakfast_price: "", lunch_price: "", dinner_price: "" },
    { menu_date: "", breakfast: "", lunch: "", dinner: "", breakfast_price: "", lunch_price: "", dinner_price: "" },
    { menu_date: "", breakfast: "", lunch: "", dinner: "", breakfast_price: "", lunch_price: "", dinner_price: "" },
    { menu_date: "", breakfast: "", lunch: "", dinner: "", breakfast_price: "", lunch_price: "", dinner_price: "" },
    { menu_date: "", breakfast: "", lunch: "", dinner: "", breakfast_price: "", lunch_price: "", dinner_price: "" },
  ]);

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const todayDate = new Date().toISOString().split("T")[0];

  const fetchMenu = async () => {
    try {
      const res = await api.get("/menu");
      setMenu(res.data);
    } catch (error) {
      alert(error.response?.data?.detail || "Failed to load menu");
    }
  };

  const fetchTodayMenu = async () => {
    try {
      const res = await api.get("/menu/today");
      setTodayMenu(res.data);
    } catch {
      setTodayMenu(null);
    }
  };

  useEffect(() => {
    fetchMenu();
    fetchTodayMenu();
  }, []);

  const resetForm = () => {
    setForm({
      menu_date: "",
      breakfast: "",
      lunch: "",
      dinner: "",
      breakfast_price: "",
      lunch_price: "",
      dinner_price: "",
    });
    setEditingId(null);
  };

  const resetWeekForm = () => {
    setWeekForm([
      { menu_date: "", breakfast: "", lunch: "", dinner: "", breakfast_price: "", lunch_price: "", dinner_price: "" },
      { menu_date: "", breakfast: "", lunch: "", dinner: "", breakfast_price: "", lunch_price: "", dinner_price: "" },
      { menu_date: "", breakfast: "", lunch: "", dinner: "", breakfast_price: "", lunch_price: "", dinner_price: "" },
      { menu_date: "", breakfast: "", lunch: "", dinner: "", breakfast_price: "", lunch_price: "", dinner_price: "" },
      { menu_date: "", breakfast: "", lunch: "", dinner: "", breakfast_price: "", lunch_price: "", dinner_price: "" },
      { menu_date: "", breakfast: "", lunch: "", dinner: "", breakfast_price: "", lunch_price: "", dinner_price: "" },
      { menu_date: "", breakfast: "", lunch: "", dinner: "", breakfast_price: "", lunch_price: "", dinner_price: "" },
    ]);
  };

  const autoFillNext7Days = () => {
    const today = new Date();

    const updatedWeek = Array.from({ length: 7 }, (_, index) => {
      const nextDate = new Date(today);
      nextDate.setDate(today.getDate() + index);

      const yyyy = nextDate.getFullYear();
      const mm = String(nextDate.getMonth() + 1).padStart(2, "0");
      const dd = String(nextDate.getDate()).padStart(2, "0");

      return {
        menu_date: `${yyyy}-${mm}-${dd}`,
        breakfast: "",
        lunch: "",
        dinner: "",
        breakfast_price: "",
        lunch_price: "",
        dinner_price: "",
      };
    });

    setWeekForm(updatedWeek);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      menu_date: form.menu_date,
      breakfast: form.breakfast,
      lunch: form.lunch,
      dinner: form.dinner,
      breakfast_price: Number(form.breakfast_price || 0),
      lunch_price: Number(form.lunch_price || 0),
      dinner_price: Number(form.dinner_price || 0),
    };

    try {
      if (editingId) {
        await api.put(`/menu/${editingId}`, payload);
        alert("Menu updated successfully");
      } else {
        await api.post("/menu", payload);
        alert("Menu added successfully");
      }

      resetForm();
      fetchMenu();
      fetchTodayMenu();
    } catch (error) {
      alert(error.response?.data?.detail || "Failed to save menu");
    }
  };

  const handleWeeklySubmit = async (e) => {
    e.preventDefault();

    const validItems = weekForm.filter(
      (item) =>
        item.menu_date &&
        item.breakfast &&
        item.lunch &&
        item.dinner
    );

    if (validItems.length === 0) {
      alert("Please fill at least one full day");
      return;
    }

    try {
      await api.post("/menu/weekly", {
        items: validItems.map((item) => ({
          ...item,
          breakfast_price: Number(item.breakfast_price || 0),
          lunch_price: Number(item.lunch_price || 0),
          dinner_price: Number(item.dinner_price || 0),
        })),
      });

      alert("Whole week menu saved successfully");
      resetWeekForm();
      fetchMenu();
      fetchTodayMenu();
    } catch (error) {
      alert(error.response?.data?.detail || "Failed to save weekly menu");
    }
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setForm({
      menu_date: item.menu_date,
      breakfast: item.breakfast,
      lunch: item.lunch,
      dinner: item.dinner,
      breakfast_price: item.breakfast_price || "",
      lunch_price: item.lunch_price || "",
      dinner_price: item.dinner_price || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    const ok = window.confirm("Are you sure you want to delete this menu?");
    if (!ok) return;

    try {
      await api.delete(`/menu/${id}`);
      fetchMenu();
      fetchTodayMenu();
      alert("Menu deleted successfully");
    } catch (error) {
      alert(error.response?.data?.detail || "Failed to delete menu");
    }
  };

  const handleWeekChange = (index, field, value) => {
    const updated = [...weekForm];
    updated[index][field] = value;
    setWeekForm(updated);
  };

  const handleSendTodayMenu = async () => {
    try {
      const res = await api.post("/menu/send-today-menu");
      alert(res.data.message);
    } catch (error) {
      alert(error.response?.data?.detail || "Failed to send today menu");
    }
  };

  const formatWeekday = (dateString) => {
    const d = new Date(dateString);
    return d.toLocaleDateString("en-US", { weekday: "short" });
  };

  const formatDisplayDate = (dateString) => {
    const d = new Date(dateString);
    return d.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getTotalPrice = (item) =>
    Number(item.breakfast_price || 0) +
    Number(item.lunch_price || 0) +
    Number(item.dinner_price || 0);

  const weeklyMenu = useMemo(() => {
    return [...menu].sort((a, b) => a.menu_date.localeCompare(b.menu_date));
  }, [menu]);

  return (
    <div className="page">
      <div className="page-header premium-page-header">
        <div>
          <h1>Weekly Menu Calendar</h1>
          <p>View and manage meals in a cleaner weekly calendar style.</p>
        </div>

        <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
          <div className="menu-header-chip">📅 Weekly Menu Planner</div>

          {user.role === "admin" && (
            <button type="button" className="small-btn edit-btn" onClick={handleSendTodayMenu}>
              Send Today Menu
            </button>
          )}
        </div>
      </div>

      {todayMenu ? (
        <div className="premium-today-menu">
          <div className="premium-today-top">
            <div>
              <span className="today-label">Today’s Menu</span>
              <h2>{formatDisplayDate(todayMenu.menu_date)}</h2>
            </div>
            <div className="today-glow-badge">{formatWeekday(todayMenu.menu_date)}</div>
          </div>

          <div className="premium-meal-grid">
            <div className="premium-meal-card breakfast-card">
              <div className="meal-icon">🌅</div>
              <h3>Breakfast</h3>
              <p>{todayMenu.breakfast}</p>
              <strong>₹{todayMenu.breakfast_price || 0}</strong>
            </div>

            <div className="premium-meal-card lunch-card">
              <div className="meal-icon">☀️</div>
              <h3>Lunch</h3>
              <p>{todayMenu.lunch}</p>
              <strong>₹{todayMenu.lunch_price || 0}</strong>
            </div>

            <div className="premium-meal-card dinner-card">
              <div className="meal-icon">🌙</div>
              <h3>Dinner</h3>
              <p>{todayMenu.dinner}</p>
              <strong>₹{todayMenu.dinner_price || 0}</strong>
            </div>
          </div>

          <div className="info-card" style={{ marginTop: "16px" }}>
            <h3>Total Day Price: ₹{getTotalPrice(todayMenu)}</h3>
          </div>
        </div>
      ) : (
        <div className="info-card">
          <h3>No menu available for today</h3>
          <p>Add today's menu and it will appear here automatically.</p>
        </div>
      )}

      {user.role === "admin" && (
        <>
          <form className="premium-menu-form" onSubmit={handleSubmit}>
            <div className="premium-form-top">
              <div>
                <h3>{editingId ? "Edit Single Day Menu" : "Create Single Day Menu"}</h3>
                <p>Add or update meals and prices for one selected date.</p>
              </div>
              <div className="premium-form-badge">
                {editingId ? "Editing Mode" : "Single Entry"}
              </div>
            </div>

            <div className="premium-form-grid">
              <div className="input-group">
                <label>Menu Date</label>
                <input
                  type="date"
                  value={form.menu_date}
                  onChange={(e) => setForm({ ...form, menu_date: e.target.value })}
                  required
                />
              </div>

              <div className="input-group">
                <label>Breakfast</label>
                <input
                  placeholder="e.g. Poha, Tea"
                  value={form.breakfast}
                  onChange={(e) => setForm({ ...form, breakfast: e.target.value })}
                  required
                />
              </div>

              <div className="input-group">
                <label>Breakfast Price</label>
                <input
                  type="number"
                  placeholder="e.g. 20"
                  value={form.breakfast_price}
                  onChange={(e) => setForm({ ...form, breakfast_price: e.target.value })}
                  required
                />
              </div>

              <div className="input-group">
                <label>Lunch</label>
                <input
                  placeholder="e.g. Dal Rice"
                  value={form.lunch}
                  onChange={(e) => setForm({ ...form, lunch: e.target.value })}
                  required
                />
              </div>

              <div className="input-group">
                <label>Lunch Price</label>
                <input
                  type="number"
                  placeholder="e.g. 40"
                  value={form.lunch_price}
                  onChange={(e) => setForm({ ...form, lunch_price: e.target.value })}
                  required
                />
              </div>

              <div className="input-group">
                <label>Dinner</label>
                <input
                  placeholder="e.g. Roti Sabji"
                  value={form.dinner}
                  onChange={(e) => setForm({ ...form, dinner: e.target.value })}
                  required
                />
              </div>

              <div className="input-group">
                <label>Dinner Price</label>
                <input
                  type="number"
                  placeholder="e.g. 35"
                  value={form.dinner_price}
                  onChange={(e) => setForm({ ...form, dinner_price: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="menu-form-actions">
              <button type="submit">
                {editingId ? "Update Menu" : "Add Menu"}
              </button>

              {editingId && (
                <button type="button" className="secondary-btn" onClick={resetForm}>
                  Cancel
                </button>
              )}
            </div>
          </form>

          <form className="premium-menu-form" onSubmit={handleWeeklySubmit}>
            <div className="premium-form-top">
              <div>
                <h3>Add Whole Week Menu</h3>
                <p>Fill up to 7 days with menu and prices.</p>
              </div>
              <div className="premium-form-badge">Whole Week</div>
            </div>

            <div className="weekly-admin-grid">
              {weekForm.map((day, index) => (
                <div className="weekly-day-card" key={index}>
                  <h4>Day {index + 1}</h4>

                  <div className="input-group">
                    <label>Date</label>
                    <input
                      type="date"
                      value={day.menu_date}
                      onChange={(e) =>
                        handleWeekChange(index, "menu_date", e.target.value)
                      }
                    />
                  </div>

                  <div className="input-group">
                    <label>Breakfast</label>
                    <input
                      value={day.breakfast}
                      onChange={(e) =>
                        handleWeekChange(index, "breakfast", e.target.value)
                      }
                      placeholder="Breakfast"
                    />
                  </div>

                  <div className="input-group">
                    <label>Breakfast Price</label>
                    <input
                      type="number"
                      value={day.breakfast_price}
                      onChange={(e) =>
                        handleWeekChange(index, "breakfast_price", e.target.value)
                      }
                      placeholder="20"
                    />
                  </div>

                  <div className="input-group">
                    <label>Lunch</label>
                    <input
                      value={day.lunch}
                      onChange={(e) =>
                        handleWeekChange(index, "lunch", e.target.value)
                      }
                      placeholder="Lunch"
                    />
                  </div>

                  <div className="input-group">
                    <label>Lunch Price</label>
                    <input
                      type="number"
                      value={day.lunch_price}
                      onChange={(e) =>
                        handleWeekChange(index, "lunch_price", e.target.value)
                      }
                      placeholder="40"
                    />
                  </div>

                  <div className="input-group">
                    <label>Dinner</label>
                    <input
                      value={day.dinner}
                      onChange={(e) =>
                        handleWeekChange(index, "dinner", e.target.value)
                      }
                      placeholder="Dinner"
                    />
                  </div>

                  <div className="input-group">
                    <label>Dinner Price</label>
                    <input
                      type="number"
                      value={day.dinner_price}
                      onChange={(e) =>
                        handleWeekChange(index, "dinner_price", e.target.value)
                      }
                      placeholder="35"
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="menu-form-actions">
              <button type="submit">Save Whole Week</button>

              <button
                type="button"
                className="secondary-btn"
                onClick={autoFillNext7Days}
              >
                Auto Fill Next 7 Days
              </button>

              <button
                type="button"
                className="secondary-btn"
                onClick={resetWeekForm}
              >
                Reset Week
              </button>
            </div>
          </form>
        </>
      )}

      <div className="premium-weekly-section">
        <div className="section-head-row">
          <h2>Menu Calendar Cards</h2>
          <span className="menu-count-badge">{weeklyMenu.length} Days</span>
        </div>

        <div className="weekly-calendar-grid">
          {weeklyMenu.map((item) => (
            <div
              key={item.id}
              className={`calendar-menu-card ${
                item.menu_date === todayDate ? "today-card-highlight" : ""
              }`}
            >
              <div className="calendar-card-header">
                <div className="calendar-day-pill">{formatWeekday(item.menu_date)}</div>
                {item.menu_date === todayDate && (
                  <div className="today-mini-badge">Today</div>
                )}
              </div>

              <div className="calendar-date-text">
                {formatDisplayDate(item.menu_date)}
              </div>

              <div className="calendar-meals">
                <div className="calendar-meal breakfast-lite">
                  <span>🌅 Breakfast</span>
                  <strong>{item.breakfast}</strong>
                  <small>₹{item.breakfast_price || 0}</small>
                </div>

                <div className="calendar-meal lunch-lite">
                  <span>☀️ Lunch</span>
                  <strong>{item.lunch}</strong>
                  <small>₹{item.lunch_price || 0}</small>
                </div>

                <div className="calendar-meal dinner-lite">
                  <span>🌙 Dinner</span>
                  <strong>{item.dinner}</strong>
                  <small>₹{item.dinner_price || 0}</small>
                </div>
              </div>

              <div className="user-info-row" style={{ marginTop: "10px" }}>
                <span>Total</span>
                <strong>₹{getTotalPrice(item)}</strong>
              </div>

              {user.role === "admin" && (
                <div className="day-card-actions">
                  <button
                    type="button"
                    className="small-btn edit-btn"
                    onClick={() => handleEdit(item)}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    className="small-btn delete-btn"
                    onClick={() => handleDelete(item.id)}
                  >
                    Delete
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}