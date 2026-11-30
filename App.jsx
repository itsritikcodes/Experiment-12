import { useCallback, useEffect, useMemo, useState } from "react";

const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/$/, "");
const emptyForm = { name: "", email: "", course: "", age: "" };

export default function App() {
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadStudents = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`${API_URL}/api/students`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to load students.");
      setStudents(data);
    } catch (err) {
      setError(`${err.message} Check that the backend is running and VITE_API_URL is correct.`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadStudents(); }, [loadStudents]);

  const filteredStudents = useMemo(() => {
    const term = search.toLowerCase().trim();
    if (!term) return students;
    return students.filter((student) =>
      [student.name, student.email, student.course].some((value) => value.toLowerCase().includes(term))
    );
  }, [students, search]);

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const url = editingId
        ? `${API_URL}/api/students/${editingId}`
        : `${API_URL}/api/students`;
      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, age: Number(form.age) })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to save student.");
      setNotice(editingId ? "Student updated successfully." : "Student added successfully.");
      resetForm();
      await loadStudents();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function startEdit(student) {
    setEditingId(student._id);
    setForm({
      name: student.name,
      email: student.email,
      course: student.course,
      age: String(student.age)
    });
    setNotice("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function deleteStudent(id) {
    if (!window.confirm("Are you sure you want to delete this student?")) return;
    setError("");
    setNotice("");
    try {
      const response = await fetch(`${API_URL}/api/students/${id}`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to delete student.");
      setNotice(data.message);
      if (editingId === id) resetForm();
      await loadStudents();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="StudentHub home">
          <span className="brand-mark">S</span>
          <span>Student<span className="brand-light">Hub</span></span>
        </a>
        <span className="topbar-tag">MERN STACK PROJECT</span>
      </header>

      <section className="hero">
        <div>
          <p className="eyebrow">STUDENT DIRECTORY</p>
          <h1>Manage your students<span>.</span></h1>
          <p className="hero-copy">Add, update, search and organize student records in one place.</p>
        </div>
        <div className="hero-stat">
          <span className="stat-number">{students.length}</span>
          <span className="stat-label">Total students</span>
        </div>
      </section>

      {error && <div className="alert error" role="alert">{error}</div>}
      {notice && <div className="alert success" role="status">{notice}</div>}

      <section className="content-grid">
        <form className="panel form-panel" onSubmit={handleSubmit}>
          <div className="panel-heading">
            <div>
              <p className="eyebrow">{editingId ? "EDIT RECORD" : "NEW RECORD"}</p>
              <h2>{editingId ? "Update student" : "Add a student"}</h2>
            </div>
            <span className="heading-icon">＋</span>
          </div>

          <label htmlFor="name">Full name</label>
          <input id="name" name="name" value={form.name} onChange={handleChange} placeholder="e.g. Aanya Sharma" required maxLength="80" />

          <label htmlFor="email">Email address</label>
          <input id="email" name="email" type="email" value={form.email} onChange={handleChange} placeholder="student@example.com" required />

          <label htmlFor="course">Course / Branch</label>
          <input id="course" name="course" value={form.course} onChange={handleChange} placeholder="e.g. Computer Science" required maxLength="80" />

          <label htmlFor="age">Age</label>
          <input id="age" name="age" type="number" min="1" max="120" value={form.age} onChange={handleChange} placeholder="e.g. 20" required />

          <div className="form-actions">
            <button className="primary-button" type="submit" disabled={saving}>
              {saving ? "Saving..." : editingId ? "Save changes" : "Add student"}
            </button>
            {editingId && <button className="secondary-button" type="button" onClick={resetForm}>Cancel</button>}
          </div>
        </form>

        <section className="panel list-panel">
          <div className="list-heading">
            <div>
              <p className="eyebrow">YOUR DATABASE</p>
              <h2>Student records</h2>
            </div>
            <span className="count-pill">{filteredStudents.length} records</span>
          </div>

          <div className="search-wrap">
            <span aria-hidden="true">⌕</span>
            <input
              aria-label="Search students"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by name, email or course..."
            />
          </div>

          {loading ? (
            <div className="empty-state"><div className="spinner" />Loading students...</div>
          ) : filteredStudents.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">▤</div>
              <strong>{search ? "No matching students" : "No students yet"}</strong>
              <span>{search ? "Try another search term." : "Add your first student using the form."}</span>
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>STUDENT</th><th>COURSE</th><th>AGE</th><th>ACTIONS</th></tr>
                </thead>
                <tbody>
                  {filteredStudents.map((student) => (
                    <tr key={student._id}>
                      <td>
                        <div className="student-cell">
                          <span className="avatar">{student.name.charAt(0).toUpperCase()}</span>
                          <span><strong>{student.name}</strong><small>{student.email}</small></span>
                        </div>
                      </td>
                      <td>{student.course}</td>
                      <td>{student.age}</td>
                      <td>
                        <div className="actions">
                          <button className="icon-button edit" type="button" onClick={() => startEdit(student)} aria-label={`Edit ${student.name}`} title="Edit">✎</button>
                          <button className="icon-button delete" type="button" onClick={() => deleteStudent(student._id)} aria-label={`Delete ${student.name}`} title="Delete">×</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </section>

      <footer>Built with React · Express · Node.js · MongoDB</footer>
    </main>
  );
}