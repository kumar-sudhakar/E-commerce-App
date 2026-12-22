
import { assets } from "../assets/assets";
import { toast } from "react-toastify";

const Navbar = ({ setToken }) => {

    const logout = () => {
        localStorage.removeItem("token");
        setToken("");
        toast.success("Logged out successfully");
    };

    return (
        <div className="flex items-center py-3 px-[4%] justify-between bg-white shadow-sm">

            <img
                src={assets.logo}
                style={{ width: "max(10%, 80px)" }}
                alt="Store Logo"
            />

            <button
                onClick={logout}
                className="bg-gray-800 hover:bg-black text-white px-5 py-2 sm:px-7 rounded-full text-xs sm:text-sm transition-all duration-200"
            >
                Logout
            </button>

        </div>
    );
};

export default Navbar;
