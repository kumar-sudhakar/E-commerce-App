
import { useState } from "react";
import axios from "axios";
import { backendUrl } from "../App";
import { toast } from "react-toastify";

const Login = ({ setToken }) => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);

    const onSubmitHandler = async (e) => {
        e.preventDefault();

        try {
            setLoading(true);

            const response = await axios.post(
                backendUrl + "/api/user/admin",
                {
                    email,
                    password,
                }
            );

            if (response.data.success && response.data.token) {
                setToken(response.data.token);

                toast.success("Admin login successful!");
            } else {
                toast.error(
                    response.data.message || "Login failed"
                );
            }

        } catch (error) {
            console.error("Admin Login Error:", error);

            toast.error(
                error.response?.data?.message ||
                "Unable to login. Please check your credentials or server."
            );

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center w-full bg-gray-50">

            <div className="bg-white shadow-md rounded-lg px-8 py-6 max-w-md w-full">

                <h1 className="text-2xl font-bold mb-2 text-center">
                    Admin Panel
                </h1>

                <p className="text-sm text-gray-500 text-center mb-6">
                    Login to manage your store
                </p>

                <form onSubmit={onSubmitHandler}>

                    {/* Email */}
                    <div className="mb-4 min-w-72">

                        <p className="text-sm font-medium text-gray-700 mb-2">
                            Email Address
                        </p>

                        <input
                            className="rounded-md w-full px-3 py-2 border border-gray-300 outline-none focus:border-black"
                            type="email"
                            placeholder="your@email.com"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />

                    </div>

                    {/* Password */}
                    <div className="mb-5 min-w-72">

                        <p className="text-sm font-medium text-gray-700 mb-2">
                            Password
                        </p>

                        <input
                            className="rounded-md w-full px-3 py-2 border border-gray-300 outline-none focus:border-black"
                            type="password"
                            placeholder="Enter your password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />

                    </div>

                    {/* Login Button */}
                    <button
                        className="mt-2 w-full py-2 px-4 rounded-md text-white bg-black hover:bg-gray-800 disabled:bg-gray-400 transition"
                        type="submit"
                        disabled={loading}
                    >
                        {loading ? "Logging in..." : "Login"}
                    </button>

                </form>

            </div>

        </div>
    );
};

export default Login;
