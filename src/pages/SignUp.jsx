import { createUserWithEmailAndPassword } from "firebase/auth";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { auth } from "../config/firebase";
import { useDispatch } from "react-redux";
import { signUpUser } from "../features/todos/todoSlice";
import { toast } from "react-toastify";

const SignUp = () => {
  const [input, setInput] = useState({
    email: "",
    password: "",
  });
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleChange = (e) => {
    setInput({ ...input, [e.target.id]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (input.email.trim() == "" || input.password.trim() == "") {
      toast.error("Enter all Fields Correctly !");
      return;
    }
    try {
      dispatch(signUpUser({ email: input.email, password: input.password }));
      toast.success("Account created successfully!");
      navigate("/");
    } catch (error) {
      toast.error("Signup Failed ! Please Try Again.");
      console.log(error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-[#111111] to-[#1c1c1c] flex items-center justify-center px-5 font-[Poppins]">
      <div className="w-full max-w-md bg-white/10 backdrop-blur-lg rounded-3xl shadow-2xl border border-white/20 p-8 text-white">
        <h2 className="text-center text-3xl font-semibold mb-8 tracking-wide">
          Sign Up
        </h2>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label
              htmlFor="email"
              className="block mb-2 text-sm font-semibold text-gray-200"
            >
              Email Address
            </label>
            <input
              type="email"
              id="email"
              onChange={handleChange}
              value={input.email}
              placeholder="abc@mail.com"
              className="w-full bg-white/10 border border-gray-500 text-white text-sm rounded-lg focus:border-white p-3 outline-none placeholder-gray-400 transition-all"
            />
          </div>
          <div>
            <label
              htmlFor="password"
              className="block mb-2 text-sm font-semibold text-gray-200"
            >
              Password
            </label>
            <input
              type="password"
              id="password"
              onChange={handleChange}
              value={input.password}
              placeholder="*********"
              className="w-full bg-white/10 border border-gray-500 text-white text-sm rounded-lg focus:border-white p-3 outline-none placeholder-gray-400 transition-all"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2.5 px-6 rounded-lg bg-white text-black font-semibold tracking-wide shadow-md hover:bg-gray-300 transition-all"
          >
            Sign Up
          </button>
          <p className="text-center text-sm font-medium text-gray-300 mt-4">
            Already have an account?{" "}
            <Link
              to="/sign-in"
              className="text-white font-semibold underline hover:text-gray-300"
            >
              Sign In
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default SignUp;
