import { useState } from "react";
import api from "../api/axios";

export default function ProfilePage() {
  const savedUser = JSON.parse(localStorage.getItem("user") || "{}");

  const [user, setUser] = useState(savedUser);
  const [editMode, setEditMode] = useState(false);

  const [profileForm, setProfileForm] = useState({
    name: savedUser.name || "",
    room_no: savedUser.room_no || "",
    phone: savedUser.phone || "",
  });

  const [passwordForm, setPasswordForm] = useState({
    old_password: "",
    new_password: "",
  });

  const handleProfileUpdate = async (e) => {
    e.preventDefault();

    try {
      const res = await api.put(`/students/update-profile/${user.id}`, profileForm);

      setUser(res.data.user);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      setEditMode(false);
      alert(res.data.message || "Profile updated successfully");
    } catch (error) {
      alert(error.response?.data?.detail || "Failed to update profile");
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();

    try {
      const res = await api.post(`/auth/change-password/${user.id}`, passwordForm);

      alert(res.data.message || "Password changed successfully");

      setPasswordForm({
        old_password: "",
        new_password: "",
      });
    } catch (error) {
      alert(error.response?.data?.detail || "Failed to change password");
    }
  };

  return (
    <div className="page">
      <div className="page-header premium-page-header">
        <div>
          <h1>Profile</h1>
          <p>View account details and change your password.</p>
        </div>
        <div className="menu-header-chip">👤 Profile</div>
      </div>

      <div className="premium-menu-form">
        <div className="premium-form-top">
          <div>
            <h3>User Details</h3>
            <p>Your account information</p>
          </div>

          <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
            <div className="premium-form-badge">{user.role}</div>
            {!editMode ? (
              <button type="button" onClick={() => setEditMode(true)}>
                Edit Profile
              </button>
            ) : (
              <button type="button" onClick={() => setEditMode(false)}>
                Cancel
              </button>
            )}
          </div>
        </div>

        {!editMode ? (
          <div className="user-info-list">
            <div className="user-info-row">
              <span>Name</span>
              <strong>{user.name}</strong>
            </div>

            <div className="user-info-row">
              <span>Email</span>
              <strong>{user.email}</strong>
            </div>

            <div className="user-info-row">
              <span>Room No</span>
              <strong>{user.room_no || "-"}</strong>
            </div>

            <div className="user-info-row">
              <span>Phone</span>
              <strong>{user.phone || "-"}</strong>
            </div>

            <div className="user-info-row">
              <span>Role</span>
              <strong>{user.role}</strong>
            </div>
          </div>
        ) : (
          <form onSubmit={handleProfileUpdate}>
            <div className="premium-form-grid">
              <div className="input-group">
                <label>Name</label>
                <input
                  type="text"
                  value={profileForm.name}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, name: e.target.value })
                  }
                  required
                />
              </div>

              <div className="input-group">
                <label>Email</label>
                <input type="email" value={user.email} disabled />
              </div>

              <div className="input-group">
                <label>Room No</label>
                <input
                  type="text"
                  value={profileForm.room_no}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, room_no: e.target.value })
                  }
                />
              </div>

              <div className="input-group">
                <label>Phone</label>
                <input
                  type="text"
                  value={profileForm.phone}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, phone: e.target.value })
                  }
                />
              </div>

              <div className="input-group">
                <label>Role</label>
                <input type="text" value={user.role} disabled />
              </div>
            </div>

            <div className="menu-form-actions">
              <button type="submit">Save Changes</button>
            </div>
          </form>
        )}
      </div>

      <form className="premium-menu-form" onSubmit={handlePasswordChange}>
        <div className="premium-form-top">
          <div>
            <h3>Change Password</h3>
            <p>Enter your old password and set a new one.</p>
          </div>
          <div className="premium-form-badge">Security</div>
        </div>

        <div className="premium-form-grid">
          <div className="input-group">
            <label>Old Password</label>
            <input
              type="password"
              placeholder="Enter old password"
              value={passwordForm.old_password}
              onChange={(e) =>
                setPasswordForm({
                  ...passwordForm,
                  old_password: e.target.value,
                })
              }
              required
            />
          </div>

          <div className="input-group">
            <label>New Password</label>
            <input
              type="password"
              placeholder="Enter new password"
              value={passwordForm.new_password}
              onChange={(e) =>
                setPasswordForm({
                  ...passwordForm,
                  new_password: e.target.value,
                })
              }
              required
            />
          </div>
        </div>

        <div className="menu-form-actions">
          <button type="submit">Change Password</button>
        </div>
      </form>
    </div>
  );
}