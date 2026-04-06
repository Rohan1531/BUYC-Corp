import { useState } from "react";

const OEM_DATA = [
  { id: 1, manufacturer: "Honda", model_name: "City", year: 2015, list_price: 1200000, mileage_kmpl: 17.4, power_bhp: 118, max_speed_kmph: 195, available_colors: "White,Silver,Black,Red" },
  { id: 2, manufacturer: "Honda", model_name: "City", year: 2020, list_price: 1500000, mileage_kmpl: 18.0, power_bhp: 121, max_speed_kmph: 200, available_colors: "White,Silver,Black,Red,Blue" },
  { id: 3, manufacturer: "Maruti", model_name: "Swift", year: 2022, list_price: 750000, mileage_kmpl: 22.0, power_bhp: 90, max_speed_kmph: 180, available_colors: "White,Red,Blue,Orange,Silver" },
  { id: 4, manufacturer: "Maruti", model_name: "Baleno", year: 2021, list_price: 850000, mileage_kmpl: 22.4, power_bhp: 90, max_speed_kmph: 180, available_colors: "White,Silver,Blue,Red" },
  { id: 5, manufacturer: "Hyundai", model_name: "Creta", year: 2023, list_price: 1500000, mileage_kmpl: 17.0, power_bhp: 115, max_speed_kmph: 185, available_colors: "White,Black,Silver,Red,Blue" },
  { id: 6, manufacturer: "Toyota", model_name: "Fortuner", year: 2021, list_price: 3500000, mileage_kmpl: 10.0, power_bhp: 204, max_speed_kmph: 200, available_colors: "White,Black,Silver,Grey" },
];

const INITIAL_CARS = [
  {
    id: 1, dealer_id: 1, oem_spec_id: 1,
    title: "Honda City 2015 - Single Owner",
    description: "Well maintained. Serviced at Honda dealer every 10k. All papers clear. Insurance valid. New tyres fitted.",
    image_url: "https://images.unsplash.com/photo-1619767886558-efdc259b6e09?w=500",
    price: 650000, kms_driven: 45000, color: "White",
    major_scratches: 0, original_paint: "Yes", accidents_reported: 0,
    previous_buyers: 1, registration_place: "Delhi", dealer_name: "Rohan Kaushik"
  },
  {
    id: 2, dealer_id: 1, oem_spec_id: 3,
    title: "Maruti Swift 2022 - Like New",
    description: "First owner. Garage kept. Barely driven, all original parts. Extended warranty available. Clean title.",
    image_url: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=500",
    price: 620000, kms_driven: 8000, color: "Red",
    major_scratches: 0, original_paint: "Yes", accidents_reported: 0,
    previous_buyers: 1, registration_place: "Delhi", dealer_name: "Rohan Kaushik"
  },
  {
    id: 3, dealer_id: 2, oem_spec_id: 6,
    title: "Toyota Fortuner 2021 - 4x4 Diesel Auto",
    description: "Diesel automatic, 4x4 mode. Company maintained with full service history. No accidents, original paint.",
    image_url: "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=500",
    price: 3100000, kms_driven: 30000, color: "White",
    major_scratches: 0, original_paint: "Yes", accidents_reported: 0,
    previous_buyers: 1, registration_place: "Mumbai", dealer_name: "Kaushik Motors"
  },
];

const rupees = (n) => "₹" + Number(n).toLocaleString("en-IN");

export default function App() {
  const [page, setPage] = useState("login");
  const [user, setUser] = useState(null);
  const [cars, setCars] = useState(INITIAL_CARS);
  const [viewCar, setViewCar] = useState(null);
  const [editCar, setEditCar] = useState(null);
  const [filters, setFilters] = useState({ maxPrice: "", color: "", minMileage: "" });
  const [selected, setSelected] = useState([]);

  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [signupForm, setSignupForm] = useState({ name: "", email: "", password: "", role: "dealer" });
  const [addForm, setAddForm] = useState({
    oem_spec_id: "1", title: "", description: "",
    image_url: "", price: "", kms_driven: "", color: "",
    major_scratches: 0, original_paint: "Yes",
    accidents_reported: 0, previous_buyers: 1, registration_place: ""
  });

  const handleLogin = () => {
    setUser({ id: 1, name: loginForm.email.split("@")[0], email: loginForm.email, role: "dealer" });
    setPage("browse");
  };

  const handleSignup = () => {
    setUser({ id: Date.now(), name: signupForm.name, email: signupForm.email, role: signupForm.role });
    setPage("browse");
  };

  const logout = () => {
    setUser(null);
    setPage("login");
    setViewCar(null);
  };

  const filtered = cars.filter(c => {
    const oem = OEM_DATA.find(o => o.id === c.oem_spec_id);
    if (filters.maxPrice && c.price > Number(filters.maxPrice)) return false;
    if (filters.color && c.color.toLowerCase() !== filters.color.toLowerCase()) return false;
    if (filters.minMileage && oem && oem.mileage_kmpl < Number(filters.minMileage)) return false;
    return true;
  });

  const toggleSelect = (id) => {
    setSelected(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const deleteSelected = () => {
    setCars(cars.filter(c => !selected.includes(c.id)));
    setSelected([]);
  };

  const deleteSingle = (id) => {
    setCars(cars.filter(c => c.id !== id));
    setViewCar(null);
    setPage("browse");
  };

  const handleAdd = () => {
    const newCar = {
      ...addForm,
      id: Date.now(),
      dealer_id: user.id,
      dealer_name: user.name,
      price: Number(addForm.price),
      kms_driven: Number(addForm.kms_driven),
      image_url: addForm.image_url || "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=500"
    };
    setCars([newCar, ...cars]);
    setPage("browse");
  };

  const handleEdit = () => {
    setCars(cars.map(c =>
      c.id === editCar.id
        ? { ...c, ...editCar, price: Number(editCar.price), kms_driven: Number(editCar.kms_driven) }
        : c
    ));
    setEditCar(null);
    setPage("browse");
  };

  const inputStyle = {
    width: "100%", padding: "8px 12px", marginBottom: "12px",
    borderRadius: "6px", border: "1px solid #ccc",
    fontSize: "14px", boxSizing: "border-box"
  };
  const btnPrimary = {
    padding: "9px 18px", background: "#e87c1e", color: "#fff",
    border: "none", borderRadius: "6px", cursor: "pointer", fontWeight: "600", fontSize: "14px"
  };
  const btnSecondary = {
    padding: "9px 18px", background: "#f0f0f0", color: "#333",
    border: "1px solid #ccc", borderRadius: "6px", cursor: "pointer", fontSize: "14px"
  };
  const btnDanger = {
    padding: "9px 18px", background: "#dc3545", color: "#fff",
    border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "14px"
  };

  // LOGIN
  if (!user || page === "login") {
    return (
      <div style={{ maxWidth: "400px", margin: "80px auto", padding: "30px", border: "1px solid #ddd", borderRadius: "10px" }}>
        <h2 style={{ marginBottom: "20px", textAlign: "center" }}>BUYC Corp - Login</h2>
        <label style={{ fontSize: "13px", fontWeight: "600" }}>Email</label>
        <input style={inputStyle} value={loginForm.email} onChange={e => setLoginForm({ ...loginForm, email: e.target.value })} placeholder="your@email.com" />
        <label style={{ fontSize: "13px", fontWeight: "600" }}>Password</label>
        <input style={inputStyle} type="password" value={loginForm.password} onChange={e => setLoginForm({ ...loginForm, password: e.target.value })} placeholder="password" />
        <button style={{ ...btnPrimary, width: "100%", marginBottom: "10px" }} onClick={handleLogin}>Login</button>
        <button style={{ ...btnSecondary, width: "100%" }} onClick={() => setPage("signup")}>Don't have an account? Sign up</button>
      </div>
    );
  }

  // SIGNUP
  if (page === "signup") {
    return (
      <div style={{ maxWidth: "400px", margin: "80px auto", padding: "30px", border: "1px solid #ddd", borderRadius: "10px" }}>
        <h2 style={{ marginBottom: "20px", textAlign: "center" }}>Create Account</h2>
        <label style={{ fontSize: "13px", fontWeight: "600" }}>Name</label>
        <input style={inputStyle} value={signupForm.name} onChange={e => setSignupForm({ ...signupForm, name: e.target.value })} />
        <label style={{ fontSize: "13px", fontWeight: "600" }}>Email</label>
        <input style={inputStyle} value={signupForm.email} onChange={e => setSignupForm({ ...signupForm, email: e.target.value })} />
        <label style={{ fontSize: "13px", fontWeight: "600" }}>Password</label>
        <input style={inputStyle} type="password" value={signupForm.password} onChange={e => setSignupForm({ ...signupForm, password: e.target.value })} />
        <label style={{ fontSize: "13px", fontWeight: "600" }}>Role</label>
        <select style={inputStyle} value={signupForm.role} onChange={e => setSignupForm({ ...signupForm, role: e.target.value })}>
          <option value="dealer">Dealer</option>
          <option value="buyer">Buyer</option>
        </select>
        <button style={{ ...btnPrimary, width: "100%", marginBottom: "10px" }} onClick={handleSignup}>Create Account</button>
        <button style={{ ...btnSecondary, width: "100%" }} onClick={() => setPage("login")}>Back to Login</button>
      </div>
    );
  }

  // CAR DETAIL
  if (page === "detail" && viewCar) {
    const oem = OEM_DATA.find(o => o.id === viewCar.oem_spec_id);
    return (
      <div>
        <div style={{ padding: "12px 20px", background: "#fff", borderBottom: "1px solid #eee", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontWeight: "700", fontSize: "18px" }}>BUYC</span>
          <div style={{ display: "flex", gap: "10px" }}>
            <button style={btnSecondary} onClick={() => setPage("browse")}>← Back</button>
            <button style={btnDanger} onClick={() => deleteSingle(viewCar.id)}>Delete Listing</button>
            <button style={btnSecondary} onClick={logout}>Logout</button>
          </div>
        </div>
        <div style={{ maxWidth: "800px", margin: "30px auto", padding: "0 20px" }}>
          <img src={viewCar.image_url} alt={viewCar.title} style={{ width: "100%", height: "320px", objectFit: "cover", borderRadius: "8px", marginBottom: "20px" }} />
          <h2 style={{ marginBottom: "6px" }}>{viewCar.title}</h2>
          <p style={{ fontSize: "24px", color: "#e87c1e", fontWeight: "700", marginBottom: "16px" }}>{rupees(viewCar.price)}</p>
          <h4 style={{ marginBottom: "10px" }}>Description</h4>
          <ul style={{ paddingLeft: "20px", marginBottom: "20px" }}>
            {viewCar.description.split(". ").filter(Boolean).map((line, i) => (
              <li key={i} style={{ marginBottom: "6px", fontSize: "14px" }}>{line}</li>
            ))}
          </ul>
          <h4 style={{ marginBottom: "10px" }}>Inventory Details</h4>
          <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: "20px", fontSize: "14px" }}>
            <tbody>
              {[
                ["KMs Driven", `${viewCar.kms_driven.toLocaleString()} km`],
                ["Color", viewCar.color],
                ["Original Paint", viewCar.original_paint],
                ["Major Scratches", viewCar.major_scratches],
                ["Accidents Reported", viewCar.accidents_reported],
                ["Previous Buyers", viewCar.previous_buyers],
                ["Registration Place", viewCar.registration_place],
                ["Listed By", viewCar.dealer_name],
              ].map(([k, v]) => (
                <tr key={k} style={{ borderBottom: "1px solid #eee" }}>
                  <td style={{ padding: "8px", fontWeight: "600", width: "200px", color: "#555" }}>{k}</td>
                  <td style={{ padding: "8px" }}>{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {oem && (
            <>
              <h4 style={{ marginBottom: "10px" }}>OEM Specs ({oem.manufacturer} {oem.model_name} {oem.year})</h4>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px" }}>
                <tbody>
                  {[
                    ["New Price (OEM)", rupees(oem.list_price)],
                    ["Available Colors", oem.available_colors],
                    ["Mileage", `${oem.mileage_kmpl} kmpl`],
                    ["Power", `${oem.power_bhp} BHP`],
                    ["Max Speed", `${oem.max_speed_kmph} kmph`],
                  ].map(([k, v]) => (
                    <tr key={k} style={{ borderBottom: "1px solid #eee" }}>
                      <td style={{ padding: "8px", fontWeight: "600", width: "200px", color: "#555" }}>{k}</td>
                      <td style={{ padding: "8px" }}>{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
        </div>
      </div>
    );
  }

  // ADD CAR
  if (page === "add") {
    return (
      <div>
        <div style={{ padding: "12px 20px", background: "#fff", borderBottom: "1px solid #eee", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontWeight: "700", fontSize: "18px" }}>BUYC</span>
          <div style={{ display: "flex", gap: "10px" }}>
            <button style={btnSecondary} onClick={() => setPage("browse")}>← Cancel</button>
            <button style={btnSecondary} onClick={logout}>Logout</button>
          </div>
        </div>
        <div style={{ maxWidth: "600px", margin: "30px auto", padding: "0 20px" }}>
          <h3 style={{ marginBottom: "20px" }}>Add New Car Listing</h3>
          <label style={{ fontSize: "13px", fontWeight: "600" }}>Select OEM Model</label>
          <select style={inputStyle} value={addForm.oem_spec_id} onChange={e => setAddForm({ ...addForm, oem_spec_id: e.target.value })}>
            {OEM_DATA.map(o => <option key={o.id} value={o.id}>{o.manufacturer} {o.model_name} {o.year}</option>)}
          </select>
          <label style={{ fontSize: "13px", fontWeight: "600" }}>Title</label>
          <input style={inputStyle} value={addForm.title} onChange={e => setAddForm({ ...addForm, title: e.target.value })} placeholder="eg. Honda City 2015 - Single Owner" />
          <label style={{ fontSize: "13px", fontWeight: "600" }}>Description</label>
          <textarea style={{ ...inputStyle, height: "100px", resize: "vertical" }} value={addForm.description} onChange={e => setAddForm({ ...addForm, description: e.target.value })} placeholder="Describe the car..." />
          <label style={{ fontSize: "13px", fontWeight: "600" }}>Image URL (optional)</label>
          <input style={inputStyle} value={addForm.image_url} onChange={e => setAddForm({ ...addForm, image_url: e.target.value })} placeholder="https://..." />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
            <div>
              <label style={{ fontSize: "13px", fontWeight: "600" }}>Price (₹)</label>
              <input style={inputStyle} type="number" value={addForm.price} onChange={e => setAddForm({ ...addForm, price: e.target.value })} />
            </div>
            <div>
              <label style={{ fontSize: "13px", fontWeight: "600" }}>KMs Driven</label>
              <input style={inputStyle} type="number" value={addForm.kms_driven} onChange={e => setAddForm({ ...addForm, kms_driven: e.target.value })} />
            </div>
            <div>
              <label style={{ fontSize: "13px", fontWeight: "600" }}>Color</label>
              <input style={inputStyle} value={addForm.color} onChange={e => setAddForm({ ...addForm, color: e.target.value })} />
            </div>
            <div>
              <label style={{ fontSize: "13px", fontWeight: "600" }}>Registration Place</label>
              <input style={inputStyle} value={addForm.registration_place} onChange={e => setAddForm({ ...addForm, registration_place: e.target.value })} />
            </div>
            <div>
              <label style={{ fontSize: "13px", fontWeight: "600" }}>Major Scratches</label>
              <input style={inputStyle} type="number" value={addForm.major_scratches} onChange={e => setAddForm({ ...addForm, major_scratches: e.target.value })} />
            </div>
            <div>
              <label style={{ fontSize: "13px", fontWeight: "600" }}>Accidents Reported</label>
              <input style={inputStyle} type="number" value={addForm.accidents_reported} onChange={e => setAddForm({ ...addForm, accidents_reported: e.target.value })} />
            </div>
            <div>
              <label style={{ fontSize: "13px", fontWeight: "600" }}>Original Paint?</label>
              <select style={inputStyle} value={addForm.original_paint} onChange={e => setAddForm({ ...addForm, original_paint: e.target.value })}>
                <option>Yes</option>
                <option>No</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize: "13px", fontWeight: "600" }}>Previous Buyers</label>
              <input style={inputStyle} type="number" value={addForm.previous_buyers} onChange={e => setAddForm({ ...addForm, previous_buyers: e.target.value })} />
            </div>
          </div>
          <button style={{ ...btnPrimary, marginTop: "10px" }} onClick={handleAdd}>Add Listing</button>
        </div>
      </div>
    );
  }

  // EDIT CAR
  if (page === "edit" && editCar) {
    return (
      <div>
        <div style={{ padding: "12px 20px", background: "#fff", borderBottom: "1px solid #eee", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontWeight: "700", fontSize: "18px" }}>BUYC</span>
          <div style={{ display: "flex", gap: "10px" }}>
            <button style={btnSecondary} onClick={() => setPage("browse")}>← Cancel</button>
            <button style={btnSecondary} onClick={logout}>Logout</button>
          </div>
        </div>
        <div style={{ maxWidth: "600px", margin: "30px auto", padding: "0 20px" }}>
          <h3 style={{ marginBottom: "20px" }}>Edit Car Listing</h3>
          <label style={{ fontSize: "13px", fontWeight: "600" }}>Title</label>
          <input style={inputStyle} value={editCar.title} onChange={e => setEditCar({ ...editCar, title: e.target.value })} />
          <label style={{ fontSize: "13px", fontWeight: "600" }}>Description</label>
          <textarea style={{ ...inputStyle, height: "100px" }} value={editCar.description} onChange={e => setEditCar({ ...editCar, description: e.target.value })} />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
            <div>
              <label style={{ fontSize: "13px", fontWeight: "600" }}>Price (₹)</label>
              <input style={inputStyle} type="number" value={editCar.price} onChange={e => setEditCar({ ...editCar, price: e.target.value })} />
            </div>
            <div>
              <label style={{ fontSize: "13px", fontWeight: "600" }}>KMs Driven</label>
              <input style={inputStyle} type="number" value={editCar.kms_driven} onChange={e => setEditCar({ ...editCar, kms_driven: e.target.value })} />
            </div>
            <div>
              <label style={{ fontSize: "13px", fontWeight: "600" }}>Color</label>
              <input style={inputStyle} value={editCar.color} onChange={e => setEditCar({ ...editCar, color: e.target.value })} />
            </div>
            <div>
              <label style={{ fontSize: "13px", fontWeight: "600" }}>Original Paint?</label>
              <select style={inputStyle} value={editCar.original_paint} onChange={e => setEditCar({ ...editCar, original_paint: e.target.value })}>
                <option>Yes</option>
                <option>No</option>
              </select>
            </div>
          </div>
          <button style={{ ...btnPrimary, marginTop: "10px" }} onClick={handleEdit}>Save Changes</button>
        </div>
      </div>
    );
  }

  // BROWSE
  return (
    <div>
      <div style={{ padding: "12px 20px", background: "#fff", borderBottom: "1px solid #eee", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontWeight: "700", fontSize: "18px" }}>BUYC Corp</span>
        <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
          <span style={{ fontSize: "13px", color: "#666" }}>Hi, {user.name}</span>
          <button style={btnPrimary} onClick={() => setPage("add")}>+ Add Car</button>
          {selected.length > 0 && (
            <button style={btnDanger} onClick={deleteSelected}>Delete Selected ({selected.length})</button>
          )}
          <button style={btnSecondary} onClick={logout}>Logout</button>
        </div>
      </div>

      <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "20px" }}>
        <div style={{ display: "flex", gap: "12px", marginBottom: "20px", flexWrap: "wrap", alignItems: "flex-end" }}>
          <div>
            <label style={{ fontSize: "12px", fontWeight: "600", display: "block", marginBottom: "4px" }}>Max Price (₹)</label>
            <input style={{ ...inputStyle, width: "160px", marginBottom: 0 }} type="number" placeholder="eg. 1000000" value={filters.maxPrice} onChange={e => setFilters({ ...filters, maxPrice: e.target.value })} />
          </div>
          <div>
            <label style={{ fontSize: "12px", fontWeight: "600", display: "block", marginBottom: "4px" }}>Color</label>
            <input style={{ ...inputStyle, width: "130px", marginBottom: 0 }} placeholder="eg. White" value={filters.color} onChange={e => setFilters({ ...filters, color: e.target.value })} />
          </div>
          <div>
            <label style={{ fontSize: "12px", fontWeight: "600", display: "block", marginBottom: "4px" }}>Min Mileage (kmpl)</label>
            <input style={{ ...inputStyle, width: "150px", marginBottom: 0 }} type="number" placeholder="eg. 15" value={filters.minMileage} onChange={e => setFilters({ ...filters, minMileage: e.target.value })} />
          </div>
          <button style={btnSecondary} onClick={() => setFilters({ maxPrice: "", color: "", minMileage: "" })}>Clear</button>
        </div>

        <p style={{ fontSize: "13px", color: "#666", marginBottom: "16px" }}>{filtered.length} car(s) found</p>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "16px" }}>
          {filtered.map(car => {
            const oem = OEM_DATA.find(o => o.id === car.oem_spec_id);
            return (
              <div key={car.id} style={{ border: "1px solid #e0e0e0", borderRadius: "8px", overflow: "hidden", background: "#fff" }}>
                <div style={{ position: "relative" }}>
                  <input
                    type="checkbox"
                    checked={selected.includes(car.id)}
                    onChange={() => toggleSelect(car.id)}
                    style={{ position: "absolute", top: "10px", left: "10px", width: "16px", height: "16px", cursor: "pointer" }}
                  />
                  <img src={car.image_url} alt={car.title} style={{ width: "100%", height: "180px", objectFit: "cover", cursor: "pointer" }} onClick={() => { setViewCar(car); setPage("detail"); }} />
                </div>
                <div style={{ padding: "14px" }}>
                  <p style={{ fontWeight: "600", fontSize: "14px", marginBottom: "4px", cursor: "pointer" }} onClick={() => { setViewCar(car); setPage("detail"); }}>{car.title}</p>
                  <p style={{ fontSize: "18px", fontWeight: "700", color: "#e87c1e", marginBottom: "6px" }}>{rupees(car.price)}</p>
                  <p style={{ fontSize: "12px", color: "#666", marginBottom: "2px" }}>{car.kms_driven.toLocaleString()} km • {car.color} • {car.registration_place}</p>
                  {oem && <p style={{ fontSize: "12px", color: "#888" }}>{oem.mileage_kmpl} kmpl • {oem.power_bhp} BHP</p>}
                  <p style={{ fontSize: "12px", color: "#aaa", marginTop: "4px" }}>by {car.dealer_name}</p>
                  <div style={{ display: "flex", gap: "8px", marginTop: "10px" }}>
                    <button style={{ ...btnSecondary, fontSize: "12px", padding: "6px 12px" }} onClick={() => { setEditCar(car); setPage("edit"); }}>Edit</button>
                    <button style={{ ...btnDanger, fontSize: "12px", padding: "6px 12px" }} onClick={() => deleteSingle(car.id)}>Delete</button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <p style={{ textAlign: "center", color: "#999", marginTop: "60px" }}>No cars found. Try changing filters.</p>
        )}
      </div>
    </div>
  );
}