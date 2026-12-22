
import React, { useContext, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import {
    Search,
    UserRound,
    ShoppingBag,
    Menu,
    X,
} from "lucide-react";

import { ShopContext } from "../context/ShopContext";

const NavBar = () => {
    const {
        token,
        setToken,
        setShowSearch,
        getCartCount,
        navigate,
    } = useContext(ShopContext);

    const [showProfileMenu, setShowProfileMenu] = useState(false);
    const [showMobileMenu, setShowMobileMenu] = useState(false);

    // Logout
    const logout = () => {
        localStorage.removeItem("token");
        setToken("");
        setShowProfileMenu(false);
        setShowMobileMenu(false);
        navigate("/login");
    };

    // Close menus
    const closeMenus = () => {
        setShowProfileMenu(false);
        setShowMobileMenu(false);
    };

    // Navigation link styling
    const navLinkClass = ({ isActive }) =>
        `flex flex-col items-center gap-1 transition-colors ${
            isActive ? "text-black" : "text-gray-600 hover:text-black"
        }`;

    return (
        <div className="relative flex items-center justify-between py-5 font-medium">

            {/* Logo */}
            <Link
                to="/"
                onClick={closeMenus}
                className="text-2xl font-bold tracking-wide"
            >
                FOREVER<span className="text-gray-400">.</span>
            </Link>

            {/* Desktop Navigation */}
            <ul className="hidden sm:flex items-center gap-6 text-sm">

                <li>
                    <NavLink to="/" className={navLinkClass}>
                        HOME
                    </NavLink>
                </li>

                <li>
                    <NavLink to="/collection" className={navLinkClass}>
                        COLLECTION
                    </NavLink>
                </li>

                <li>
                    <NavLink to="/about" className={navLinkClass}>
                        ABOUT
                    </NavLink>
                </li>

                <li>
                    <NavLink to="/contact" className={navLinkClass}>
                        CONTACT
                    </NavLink>
                </li>

            </ul>

            {/* Right Side Icons */}
            <div className="flex items-center gap-5">

                {/* Search Icon */}
                <button
                    type="button"
                    onClick={() => {
                        setShowSearch(true);
                        closeMenus();
                    }}
                    aria-label="Search products"
                    className="hover:text-gray-500 transition-colors"
                >
                    <Search
                        size={22}
                        strokeWidth={1.7}
                    />
                </button>

                {/* Profile Icon */}
                <div className="relative">

                    {token ? (
                        <>
                            <button
                                type="button"
                                onClick={() =>
                                    setShowProfileMenu((prev) => !prev)
                                }
                                aria-label="Account menu"
                                aria-expanded={showProfileMenu}
                                className="flex items-center hover:text-gray-500 transition-colors"
                            >
                                <UserRound
                                    size={22}
                                    strokeWidth={1.7}
                                />
                            </button>

                            {/* Profile Dropdown */}
                            {showProfileMenu && (
                                <div className="absolute right-0 top-9 z-50 w-48 rounded-md border border-gray-200 bg-white shadow-lg overflow-hidden">

                                    <Link
                                        to="/profile"
                                        onClick={closeMenus}
                                        className="block px-4 py-3 text-sm hover:bg-gray-100 transition-colors"
                                    >
                                        My Profile
                                    </Link>

                                    <Link
                                        to="/orders"
                                        onClick={closeMenus}
                                        className="block border-t px-4 py-3 text-sm hover:bg-gray-100 transition-colors"
                                    >
                                        My Orders
                                    </Link>

                                    <button
                                        type="button"
                                        onClick={logout}
                                        className="block w-full border-t px-4 py-3 text-left text-sm text-red-600 hover:bg-gray-100 transition-colors"
                                    >
                                        Logout
                                    </button>

                                </div>
                            )}
                        </>
                    ) : (
                        <Link
                            to="/login"
                            aria-label="Login"
                            className="flex items-center hover:text-gray-500 transition-colors"
                        >
                            <UserRound
                                size={22}
                                strokeWidth={1.7}
                            />
                        </Link>
                    )}

                </div>

                {/* Cart Icon */}
                <Link
                    to="/cart"
                    aria-label="Shopping cart"
                    className="relative flex items-center hover:text-gray-500 transition-colors"
                >
                    <ShoppingBag
                        size={22}
                        strokeWidth={1.7}
                    />

                    <span className="absolute -right-2 -bottom-2 flex h-4 w-4 items-center justify-center rounded-full bg-black text-[10px] text-white">
                        {getCartCount()}
                    </span>
                </Link>

                {/* Mobile Menu Button */}
                <button
                    type="button"
                    onClick={() =>
                        setShowMobileMenu((prev) => !prev)
                    }
                    className="sm:hidden flex items-center hover:text-gray-500 transition-colors"
                    aria-label="Toggle mobile menu"
                >
                    {showMobileMenu ? (
                        <X size={23} strokeWidth={1.7} />
                    ) : (
                        <Menu size={23} strokeWidth={1.7} />
                    )}
                </button>

            </div>

            {/* Mobile Navigation */}
            {showMobileMenu && (
                <div className="absolute left-0 top-20 z-40 w-full border-t border-gray-200 bg-white shadow-md sm:hidden">

                    <div className="flex flex-col gap-4 p-5 text-sm">

                        <Link to="/" onClick={closeMenus}>
                            HOME
                        </Link>

                        <Link to="/collection" onClick={closeMenus}>
                            COLLECTION
                        </Link>

                        <Link to="/about" onClick={closeMenus}>
                            ABOUT
                        </Link>

                        <Link to="/contact" onClick={closeMenus}>
                            CONTACT
                        </Link>

                        {token ? (
                            <>
                                <div className="border-t border-gray-200" />

                                <Link
                                    to="/profile"
                                    onClick={closeMenus}
                                >
                                    MY PROFILE
                                </Link>

                                <Link
                                    to="/orders"
                                    onClick={closeMenus}
                                >
                                    MY ORDERS
                                </Link>

                                <button
                                    type="button"
                                    onClick={logout}
                                    className="text-left text-red-600"
                                >
                                    LOGOUT
                                </button>
                            </>
                        ) : (
                            <Link
                                to="/login"
                                onClick={closeMenus}
                            >
                                LOGIN
                            </Link>
                        )}

                    </div>
                </div>
            )}

        </div>
    );
};

export default NavBar;
