import { useEffect, useState } from "react";
import api from "../api/axios";

export default function MealsPage() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const [meals, setMeals] = useState([]);
  const [form, setForm] = useState({
    date: "",
    breakfast_booked: false,
    lunch_booked: false,
    dinner_booked: false,
  });

  const fetchMeals = async () => {
    const res = await api.get("/meals");
    setMeals(res.data);
  };

  useEffect(() => {
    fetchMeals();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await api.post("/meals", {
        student_id: user.id,
        date: form.date,
        breakfast_booked: form.breakfast_booked,
        lunch_booked: form.lunch_booked,
        dinner_booked: form.dinner_booked,
      });

      setForm({
        date: "",
        breakfast_booked: false,
        lunch_booked: false,
        dinner_booked: false,
      });

      fetchMeals();
      alert("Meal booked successfully");
    } catch (error) {
      alert(error.response?.data?.detail || "Failed to book meal");
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>Meal Booking</h1>
        <p>Book breakfast, lunch and dinner for your preferred day.</p>
      </div>

      <form className="form-card" onSubmit={handleSubmit}>
        <h3>Book Meal</h3>

        <input
          type="date"
          value={form.date}
          onChange={(e) => setForm({ ...form, date: e.target.value })}
          required
        />

        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={form.breakfast_booked}
            onChange={(e) =>
              setForm({ ...form, breakfast_booked: e.target.checked })
            }
          />
          Breakfast
        </label>

        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={form.lunch_booked}
            onChange={(e) =>
              setForm({ ...form, lunch_booked: e.target.checked })
            }
          />
          Lunch
        </label>

        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={form.dinner_booked}
            onChange={(e) =>
              setForm({ ...form, dinner_booked: e.target.checked })
            }
          />
          Dinner
        </label>

        <button type="submit">Book Meal</button>
      </form>

      <div className="table-card">
        <table className="modern-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Student ID</th>
              <th>Breakfast</th>
              <th>Lunch</th>
              <th>Dinner</th>
            </tr>
          </thead>
          <tbody>
            {meals.map((meal) => (
              <tr key={meal.id}>
                <td>{meal.date}</td>
                <td>{meal.student_id}</td>
                <td>{meal.breakfast_booked ? "Yes" : "No"}</td>
                <td>{meal.lunch_booked ? "Yes" : "No"}</td>
                <td>{meal.dinner_booked ? "Yes" : "No"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}