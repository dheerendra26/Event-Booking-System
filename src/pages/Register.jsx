
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { register } from "../api/eventAPI";
import { GoogleLogin } from "@react-oauth/google";
import axios from "axios";
import BackendWakeUpLoader from "../components/BackendWakeUpLoader";

const Register = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [showLoader, setShowLoader] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await register(form);
      alert("Registration successful!");
      navigate("/login");
    } catch (err) {
      alert("Registration failed or backend still starting...");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!loading) {
      setShowLoader(false);
      return;
    }

    const timeout = setTimeout(() => {
      setShowLoader(true);
    }, 3000);

    return () => clearTimeout(timeout);
  }, [loading]);

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      const res = await axios.post(
        `${process.env.REACT_APP_BACKEND_URL}/api/users/google`,
        {
          token: credentialResponse.credential,
        },
      );

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));

      navigate("/");
    } catch (err) {
      console.error(err);
      alert("Google login failed");
    }
  };

  if (showLoader) {
    return <BackendWakeUpLoader />;
  }

  return (
    <form
      onSubmit={handleRegister}
      className="max-w-sm mx-auto mt-10 p-6 bg-white shadow rounded-lg space-y-4"
    >
      <h2 className="text-xl font-bold">Register</h2>

      <input
        name="name"
        type="text"
        value={form.name}
        onChange={handleChange}
        placeholder="Full Name"
        className="w-full border p-2 rounded"
        required
      />

      <input
        name="email"
        type="email"
        value={form.email}
        onChange={handleChange}
        placeholder="Email"
        className="w-full border p-2 rounded"
        required
      />

      <input
        name="password"
        type="password"
        value={form.password}
        onChange={handleChange}
        placeholder="Password"
        className="w-full border p-2 rounded"
        required
      />

      <button
        disabled={loading}
        className="w-full bg-green-600 text-white p-2 rounded"
      >
        {loading ? "Please wait..." : "Register"}
      </button>

      <div className="flex justify-center mt-4">
        <GoogleLogin
          onSuccess={handleGoogleSuccess}
          onError={() => console.log("Login Failed")}
        />
      </div>

      <div className="mt-6 rounded-lg border border-blue-200 bg-blue-50 p-4">
        <div className="flex items-start gap-3">
          <div className="text-xl">ℹ️</div>

          <div className="space-y-2 text-sm">
            <h3 className="font-semibold text-blue-900">
              Demo Administrator Account
            </h3>

            <p className="text-blue-800">
              Want to explore all features? Use the demo administrator account
              below.
            </p>

            <div className="rounded-md bg-white p-3 border border-blue-100">
              <p>
                <span className="font-medium">Email:</span> admin1@gmail.com
              </p>
              <p>
                <span className="font-medium">Password:</span> 1234
              </p>
            </div>

            <p className="text-xs text-blue-700">
              This is a public demo account intended for testing only. Please
              do not store personal or sensitive information while using it.
            </p>
          </div>
        </div>
      </div>
    </form>
  );
};

export default Register;
