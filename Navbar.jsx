// Navbar.jsx
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import '../styles/navbar.css'
import { useCart } from "./CartContents";
import LoginCartModal from "./loginCartModal";

const Navbar = () => {
   const [loginModalOpen, setLoginModalOpen] = useState(false);
  const {countItem,setCountItem, fetchCart,setCart}=useCart()
  const navigate = useNavigate();

    const token = localStorage.getItem("access_token");


  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    setCountItem(0)
    setCart([]);
    navigate("/login"); // Redirect to login
  };
const handleCartClick = (e) => {
    e.preventDefault();
    if (!token) {
      setLoginModalOpen(true); // show modal if not logged in
    } else {
      fetchCart();
      navigate("/checkout"); // else go to checkout
    }
  };

  const handleLogin = () => {
    setLoginModalOpen(false); // close modal
    navigate("/login");
  };

  return (
  <>
    <nav className="navbar">
      <h1 className="brand">OLX</h1>
      <div className="navbar">
        <Link to="/" className="nav-links">Home</Link>
        
        <a href="/checkout" className="nav-links" onClick={handleCartClick}>
            <img src="/images/cart.jpg" className="cart-icon" alt="cart"/>
        </a>
        {countItem > 0 && (
            <span className="badge">{countItem}</span>
        )}

        <Link to="/signup"className="nav-links"> Signup</Link>
        {token ? (
            <button onClick={handleLogout} className="text-red-600 font-semibold">Logout</button>
        ) : (
            <Link to="/login" className="text-blue-600 font-semibold">Login</Link>
        )}
      </div>
    </nav>
    <LoginCartModal isOpen={loginModalOpen} onLogin={handleLogin}  />
  </>
);
}
export default Navbar;
