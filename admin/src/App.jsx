
import { Route, Routes, Navigate } from "react-router-dom";
import { useEffect, useState } from "react";

import Navbar from "./components/Navbar";
import SideBar from "./components/SideBar";

import Add from "./pages/Add";
import List from "./pages/List";
import Order from "./pages/Order";
import Login from "./components/Login";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export const backendUrl = import.meta.env.VITE_BACKEND_URL;
export const currency = "$";

const App = () => {
    const [token, setToken] = useState(
        () => localStorage.getItem("token") || ""
    );

    // Save token whenever it changes
    useEffect(() => {
        if (token) {
            localStorage.setItem("token", token);
        } else {
            localStorage.removeItem("token");
        }
    }, [token]);

    return (
        <div className="bg-gray-50 min-h-screen">

            <ToastContainer
                position="top-right"
                autoClose={3000}
                theme="colored"
            />

            {!token ? (

                <Login setToken={setToken} />

            ) : (

                <>
                    <Navbar setToken={setToken} />

                    <hr />

                    <div className="flex w-full">

                        <SideBar />

                        <div className="w-full md:w-[70%] mx-auto my-8 px-4 md:px-0 text-gray-600 text-base">

                            <Routes>

                                <Route
                                    path="/"
                                    element={<Navigate to="/add" replace />}
                                />

                                <Route
                                    path="/add"
                                    element={<Add token={token} />}
                                />

                                <Route
                                    path="/list"
                                    element={<List token={token} />}
                                />

                                <Route
                                    path="/order"
                                    element={<Order token={token} />}
                                />

                                <Route
                                    path="*"
                                    element={<Navigate to="/add" replace />}
                                />

                            </Routes>

                        </div>

                    </div>
                </>

            )}

        </div>
    );
};

export default App;
