import { useState } from "react";
import { useAuth } from "../hooks/useAuth";

export default function Register() {
  const { register } = useAuth();
  const [form, setForm] = useState({
    email: "",
    password: "",
    firstName: "",
    lastName: "",
    role: "user",
  });

  function handleSubmit(event) {
    event.preventDefault();
    register(form);
  }

  function handleChange(event) {
    setForm((form) => ({
      ...form,
      [event.target.name]: event.target.value,
    }));
  }
  return (
    <div className="form-container">
      <h2>Register</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="email"
          name="email"
          placeholder="Email"
          value={form.email}
          onChange={handleChange}
          required
        />
        <input
          type="password"
          name="password"
          placeholder="Password"
          value={form.password}
          onChange={handleChange}
          required
        />
        <input
          type="text"
          name="firstName"
          placeholder="Прошу введите имя"
          value={form.firstName}
          onChange={handleChange}
          required
        />
        <input
          type="text"
          name="lastName"
          placeholder="Прошу введите фамилию"
          value={form.lastName}
          onChange={handleChange}
          required
        />
        <button type="submit">Registration</button>
      </form>
    </div>
  );
}
