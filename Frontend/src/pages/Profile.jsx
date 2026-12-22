
import React, { useContext, useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { ShopContext } from "../context/ShopContext";
import Title from "../components/Title";

const Profile = () => {
    const { backendUrl, token, setToken, navigate } =
        useContext(ShopContext);

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProfile = async () => {
            if (!token) {
                navigate("/login");
                return;
            }

            try {
                const response = await axios.get(
                    `${backendUrl}/api/user/profile`,
                    { headers: { token } }
                );

                if (response.data.success) {
                    setUser(response.data.user);
                } else {
                    toast.error("Unable to load profile");
                }
            } catch (error) {
                console.error("Profile Error:", error);

                if (error.response?.status === 401) {
                    localStorage.removeItem("token");
                    setToken("");
                    navigate("/login");
                } else {
                    toast.error(
                        error.response?.data?.message ||
                        "Unable to load profile"
                    );
                }
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, [backendUrl, token, setToken, navigate]);

    const handleLogout = () => {
        localStorage.removeItem("token");
        setToken("");
        toast.success("Logged out successfully");
        navigate("/login");
    };

    if (loading) {
        return (
            <div className="text-center py-20">
                Loading your profile...
            </div>
        );
    }

    if (!user) return null;

    return (
        <div className="border-t pt-10 pb-20 min-h-[60vh]">

            <div className="text-2xl mb-10">
                <Title text1="MY" text2="PROFILE" />
            </div>

            <div className="max-w-xl mx-auto border rounded-lg shadow-sm overflow-hidden">

                <div className="bg-gray-50 px-6 py-8 text-center">
                    <div className="w-20 h-20 rounded-full bg-white border mx-auto flex items-center justify-center text-4xl mb-4">
                        👤
                    </div>

                    <h2 className="text-2xl font-semibold">
                        {user.name}
                    </h2>

                    <p className="text-gray-500 text-sm mt-2">
                        Welcome to FOREVER
                    </p>
                </div>

                <div className="p-6">

                    <h3 className="text-lg font-semibold mb-6">
                        Account Information
                    </h3>

                    <div className="mb-5">
                        <p className="text-sm text-gray-500 mb-1">
                            Full Name
                        </p>
                        <p className="font-medium">
                            {user.name}
                        </p>
                    </div>

                    <div className="mb-6">
                        <p className="text-sm text-gray-500 mb-1">
                            Email Address
                        </p>
                        <p className="font-medium break-all">
                            {user.email}
                        </p>
                    </div>

                    <div className="border-t pt-6">
                        <button
                            onClick={handleLogout}
                            className="w-full bg-black text-white py-3 text-sm hover:bg-gray-800 transition"
                        >
                            LOGOUT →
                        </button>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default Profile;
