import { useEffect, useState } from "react";
import {
  LayoutGrid, AlertCircle, CheckCircle2, Search, Plus, MapPin, Calendar,
  Bell, LogOut, RefreshCw, Package, Mail, Lock, User, Hash, Building2,
  GraduationCap, ShieldCheck, Sparkles, X, ImagePlus,
} from "lucide-react";
import "./App.css";

// Change this one line when we deploy the backend
const API_URL = "https://findit-backend-mmai.onrender.com";

const CATEGORIES = [
  "Bags", "Electronics", "Books", "ID Cards & Documents",
  "Accessories", "Clothing", "Keys", "Others",
];

const emptyForm = {
  status: "lost",
  title: "",
  category: "Bags",
  location: "",
  description: "",
};

function App() {
  const [items, setItems] = useState([]);
  const [active, setActive] = useState("All Items");
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [user, setUser] = useState(null);
  const [message, setMessage] = useState("");
  const [mode, setMode] = useState("login");
  const [loading, setLoading] = useState(false);

  // Report form
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const token = localStorage.getItem("token");

  // Fetch items from MongoDB
  const fetchItems = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/items`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      const data = await response.json();
      if (response.ok) {
        setItems(data.items);
      } else {
        setMessage(data.message);
      }
    } catch (error) {
      console.log("Error fetching items:", error);
    }
    setLoading(false);
  };

  // Fetch student profile
  const fetchProfile = async () => {
    try {
      const response = await fetch(`${API_URL}/api/auth/profile`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      const data = await response.json();
      if (response.ok) {
        setUser(data.user);
      } else {
        localStorage.removeItem("token");
      }
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    if (token) {
      fetchProfile();
      fetchItems();
    }
  }, []);

  // Hide the message automatically on the dashboard
  useEffect(() => {
    if (user && message) {
      const timer = setTimeout(() => setMessage(""), 3500);
      return () => clearTimeout(timer);
    }
  }, [message, user]);

  // Login
  const handleLogin = async (e) => {
    e.preventDefault();
    const email = e.target.email.value;
    const password = e.target.password.value;

    try {
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();

      if (response.ok) {
        localStorage.setItem("token", data.token);
        setUser(data.user);
        fetchItems();
        setMessage("Login successful!");
      } else {
        setMessage(data.message);
      }
    } catch (error) {
      setMessage("Unable to connect to server");
    }
  };

  // Register
  const handleRegister = async (e) => {
    e.preventDefault();

    const student = {
      name: e.target.name.value,
      email: e.target.email.value,
      registerNumber: e.target.registerNumber.value,
      department: e.target.department.value,
      year: e.target.year.value,
      password: e.target.password.value,
    };

    try {
      const response = await fetch(`${API_URL}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(student),
      });
      const data = await response.json();

      if (response.ok) {
        setMode("login");
        setMessage("Registration successful. Please login.");
      } else {
        setMessage(data.message);
      }
    } catch (error) {
      setMessage("Unable to connect to server");
    }
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    setUser(null);
    setItems([]);
    setMessage("");
  };

  // Open the report form (type = "lost" or "found")
  const openForm = (type) => {
    setForm({ ...emptyForm, status: type });
    setImageFile(null);
    setImagePreview("");
    setShowForm(true);
  };

  const handleFormChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // When the student picks an image from their computer
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setMessage("Image is too large. Please choose one under 5 MB.");
      return;
    }

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview("");
  };

  // Submit a new lost / found item (with optional image)
  const handleReportSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    // FormData lets us send text AND a file together
    const formData = new FormData();
    formData.append("status", form.status);
    formData.append("title", form.title);
    formData.append("category", form.category);
    formData.append("location", form.location);
    formData.append("description", form.description);
    if (imageFile) {
      formData.append("image", imageFile);
    }

    try {
      // Do NOT set Content-Type here. The browser sets it for files.
      const response = await fetch(`${API_URL}/api/items`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: formData,
      });
      const data = await response.json();

      if (response.ok) {
        setShowForm(false);
        setActive("All Items");
        setCategory("All");
        setMessage(
          form.status === "lost"
            ? "Lost item reported successfully!"
            : "Found item reported successfully!"
        );
        fetchItems();
      } else {
        setMessage(data.message || "Could not report item");
      }
    } catch (error) {
      setMessage("Unable to connect to server");
    }

    setSubmitting(false);
  };

  // ---------- LOGIN / REGISTER SCREEN ----------
  if (!user) {
    return (
      <div className="auth-page">
        <div className="auth-left">
          <div className="brand">FindIt<span>.</span></div>

          <div className="auth-content">
            <span className="eyebrow">SMART CAMPUS LOST &amp; FOUND</span>
            <h1>
              Lost something? <br />
              <span>Find it here.</span>
            </h1>
            <p>
              Report lost belongings, post what you found, and reconnect
              students with their valuable items quickly and safely.
            </p>

            <div className="auth-features">
              <div><ShieldCheck size={18} /> Secure student-only access</div>
              <div><Sparkles size={18} /> Report an item in under a minute</div>
              <div><MapPin size={18} /> Know exactly where items were found</div>
            </div>
          </div>

          <div className="auth-footer">© FindIt – College Project</div>
        </div>

        <div className="auth-right">
          <div className="auth-card">
            <div className="form-icon">
              <Package size={22} />
            </div>
            <h2>{mode === "login" ? "Welcome back" : "Create your account"}</h2>
            <p className="auth-sub">
              {mode === "login"
                ? "Login to your student account"
                : "Register with your student details"}
            </p>

            {mode === "login" ? (
              <form onSubmit={handleLogin}>
                <label>Email</label>
                <div className="input-wrap">
                  <Mail size={16} />
                  <input type="email" name="email" placeholder="you@college.edu" required />
                </div>

                <label>Password</label>
                <div className="input-wrap">
                  <Lock size={16} />
                  <input type="password" name="password" placeholder="Enter your password" required />
                </div>

                <button type="submit" className="primary-btn">Login</button>
              </form>
            ) : (
              <form onSubmit={handleRegister}>
                <label>Full name</label>
                <div className="input-wrap">
                  <User size={16} />
                  <input name="name" placeholder="Your full name" required />
                </div>

                <label>Email</label>
                <div className="input-wrap">
                  <Mail size={16} />
                  <input name="email" type="email" placeholder="you@college.edu" required />
                </div>

                <label>Register number</label>
                <div className="input-wrap">
                  <Hash size={16} />
                  <input name="registerNumber" placeholder="Register number" required />
                </div>

                <div className="two-cols">
                  <div>
                    <label>Department</label>
                    <div className="input-wrap">
                      <Building2 size={16} />
                      <input name="department" placeholder="e.g. CSE" required />
                    </div>
                  </div>
                  <div>
                    <label>Year</label>
                    <div className="input-wrap">
                      <GraduationCap size={16} />
                      <input name="year" placeholder="e.g. 2" required />
                    </div>
                  </div>
                </div>

                <label>Password</label>
                <div className="input-wrap">
                  <Lock size={16} />
                  <input name="password" type="password" placeholder="Create a password" required />
                </div>

                <button type="submit" className="primary-btn">Create Account</button>
              </form>
            )}

            {message && <p className="form-message">{message}</p>}

            <p className="switch-text">
              {mode === "login" ? "New to FindIt? " : "Already have an account? "}
              <span
                onClick={() => {
                  setMode(mode === "login" ? "register" : "login");
                  setMessage("");
                }}
              >
                {mode === "login" ? "Create an account" : "Login"}
              </span>
            </p>
          </div>
        </div>
      </div>
    );
  }

  // ---------- DASHBOARD ----------
  const lostCount = items.filter((i) => i.status === "lost").length;
  const foundCount = items.filter((i) => i.status === "found").length;
  const categories = ["All", ...new Set(items.map((i) => i.category).filter(Boolean))];

  const visibleItems = items
    .filter((i) =>
      active === "Lost Items" ? i.status === "lost"
      : active === "Found Items" ? i.status === "found"
      : true
    )
    .filter((i) => category === "All" || i.category === category)
    .filter((i) => {
      const text = search.toLowerCase();
      return (
        i.title?.toLowerCase().includes(text) ||
        i.location?.toLowerCase().includes(text)
      );
    });

  const navItems = [
    { label: "All Items", icon: <LayoutGrid size={19} />, count: items.length },
    { label: "Lost Items", icon: <AlertCircle size={19} />, count: lostCount },
    { label: "Found Items", icon: <CheckCircle2 size={19} />, count: foundCount },
  ];

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="brand">FindIt<span>.</span></div>

        <p className="side-label">MENU</p>
        <nav className="side-nav">
          {navItems.map((n) => (
            <button
              key={n.label}
              className={`side-link ${active === n.label ? "selected" : ""}`}
              onClick={() => setActive(n.label)}
            >
              {n.icon}
              <span className="side-text">{n.label}</span>
              <em>{n.count}</em>
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="user-card">
            <div className="avatar">{user.name?.charAt(0).toUpperCase()}</div>
            <div className="user-info">
              <b>{user.name}</b>
              <small>{user.department}</small>
            </div>
          </div>
          <button className="logout-btn" onClick={handleLogout}>
            <LogOut size={16} /> <span>Logout</span>
          </button>
        </div>
      </aside>

      <main className="main-content">
        <div className="topbar">
          <div>
            <span className="breadcrumb">Dashboard / {active}</span>
            <h3>Campus Lost &amp; Found</h3>
          </div>
          <div className="top-actions">
            <button className="icon-btn" onClick={fetchItems} title="Refresh">
              <RefreshCw size={18} className={loading ? "spin" : ""} />
            </button>
            <button className="icon-btn bell" title="Notifications">
              <Bell size={18} />
              {lostCount > 0 && <i></i>}
            </button>
          </div>
        </div>

        {message && <div className="toast">{message}</div>}

        <div className="welcome-banner">
          <div>
            <span className="banner-tag">WELCOME BACK</span>
            <h1>Hello, {user.name?.split(" ")[0]}! 👋</h1>
            <p>Find what you lost. Help others find theirs.</p>
            <div className="banner-buttons">
              <button className="btn-light" onClick={() => openForm("lost")}>
                <Plus size={16} /> Report Lost Item
              </button>
              <button className="btn-outline" onClick={() => openForm("found")}>
                <Plus size={16} /> Report Found Item
              </button>
            </div>
          </div>
          <div className="banner-art">🔎</div>
        </div>

        <div className="stats">
          <div className="stat-card">
            <div className="stat-icon purple"><Package size={22} /></div>
            <div><h3>{items.length}</h3><p>Total Reports</p></div>
          </div>
          <div className="stat-card">
            <div className="stat-icon pink"><AlertCircle size={22} /></div>
            <div><h3>{lostCount}</h3><p>Lost Items</p></div>
          </div>
          <div className="stat-card">
            <div className="stat-icon green"><CheckCircle2 size={22} /></div>
            <div><h3>{foundCount}</h3><p>Found Items</p></div>
          </div>
        </div>

        <div className="search-row">
          <div className="search-box">
            <Search size={18} />
            <input
              placeholder="Search by item name or location..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="chips">
          {categories.map((c) => (
            <button
              key={c}
              className={`chip ${category === c ? "chip-active" : ""}`}
              onClick={() => setCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="section-heading">
          <div>
            <h2>{active}</h2>
            <p>{visibleItems.length} item(s) reported on campus</p>
          </div>
        </div>

        <div className="items-grid">
          {visibleItems.map((item) => (
            <div className="item-card" key={item._id}>
              <div className={`item-picture ${item.status}`}>
                {item.imageUrl ? (
                  <img src={item.imageUrl} alt={item.title} />
                ) : (
                  <Package size={44} />
                )}
                <span className={`status ${item.status}`}>{item.status}</span>
              </div>

              <div className="item-details">
                <small className="item-category">{item.category}</small>
                <h3>{item.title}</h3>
                <p className="item-desc">{item.description}</p>
                <p className="item-meta"><MapPin size={13} /> {item.location}</p>
                {item.createdAt && (
                  <p className="item-meta">
                    <Calendar size={13} />{" "}
                    {new Date(item.createdAt).toLocaleDateString()}
                  </p>
                )}
                <div className="reporter">
                  <div className="avatar small">
                    {(item.reportedBy?.name || "S").charAt(0).toUpperCase()}
                  </div>
                  <span>{item.reportedBy?.name || "Student"}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {visibleItems.length === 0 && (
          <div className="empty-state">
            <Package size={42} />
            <h3>No items found</h3>
            <p>Try a different search or filter, or report a new item.</p>
          </div>
        )}
      </main>

      {/* ---------- REPORT ITEM POP-UP ---------- */}
      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h2>Report an item</h2>
                <p>Fill in the details so others can help.</p>
              </div>
              <button className="icon-btn" onClick={() => setShowForm(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleReportSubmit}>
              <div className="type-toggle">
                <button
                  type="button"
                  className={form.status === "lost" ? "type-active lost" : ""}
                  onClick={() => setForm({ ...form, status: "lost" })}
                >
                  I lost something
                </button>
                <button
                  type="button"
                  className={form.status === "found" ? "type-active found" : ""}
                  onClick={() => setForm({ ...form, status: "found" })}
                >
                  I found something
                </button>
              </div>

              <label>Item name</label>
              <input
                className="field"
                name="title"
                value={form.title}
                onChange={handleFormChange}
                placeholder="e.g. Black College Backpack"
                required
              />

              <div className="two-cols">
                <div>
                  <label>Category</label>
                  <select
                    className="field"
                    name="category"
                    value={form.category}
                    onChange={handleFormChange}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label>Location</label>
                  <input
                    className="field"
                    name="location"
                    value={form.location}
                    onChange={handleFormChange}
                    placeholder="e.g. College Library"
                    required
                  />
                </div>
              </div>

              <label>Description</label>
              <textarea
                className="field"
                name="description"
                value={form.description}
                onChange={handleFormChange}
                placeholder="Colour, brand, anything that helps identify it..."
                rows="3"
                required
              />

              <label>Photo (optional)</label>
              {imagePreview ? (
                <div className="image-preview">
                  <img src={imagePreview} alt="Preview" />
                  <button type="button" onClick={removeImage}>
                    <X size={14} /> Remove
                  </button>
                </div>
              ) : (
                <label className="upload-box">
                  <ImagePlus size={26} />
                  <b>Click to choose a photo</b>
                  <small>PNG or JPG, up to 5 MB</small>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    hidden
                  />
                </label>
              )}

              <button type="submit" className="primary-btn" disabled={submitting}>
                {submitting ? "Uploading..." : "Submit Report"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;