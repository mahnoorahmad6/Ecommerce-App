import { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {jwtDecode} from "jwt-decode";
import {toast} from "react-toastify"
const CartContext = createContext();

export const useCart = () => useContext(CartContext);


export const CartContents = ({ children }) => {
  const [cart, setCart] = useState([]);
  const [countItem, setCountItem] = useState(0);
  const [token, setToken] = useState(() => localStorage.getItem("access_token"));


  // Helper function to get the correct Axios config with the JWT
  const getAxiosConfig = () => ({
    headers: {
      "Content-Type": "application/json",
      'Authorization': `Bearer ${token}` 
    },
  });

  // Fetch cart items from backend
  const fetchCart = async () => {
    try {
      const res = await axios.get("http://localhost:8000/api/cart/", getAxiosConfig());
      setCart(res.data);
      // Update the total count based on the fetched cart data
      const totalCount = res.data.reduce((sum, item) => sum + item.quantity, 0);
      setCountItem(totalCount);
    } catch (error) {
      console.error("Failed to fetch cart:", error);
    }
  };
useEffect(() => {
  if (token) {
    fetchCart();
  }
}, [token])

  // Corrected addToCart function
const addToCart = async (product) => {
  try {
    const existingItem = cart.find(item => item.product.productID === product.productID);

    if (existingItem) {
      await increaseQuantity(existingItem.id);
      return;
    }

    // Add temporary item for immediate UI feedback
    setCart(prevCart => [...prevCart, { product: { ...product }, quantity: 1 }]);
    setCountItem(prevCount => prevCount + 1);

    // Sync with backend
    const response = await axios.post(
      "http://localhost:8000/api/cart/add/",
      { product_id: product.productID, quantity: 1 },
      getAxiosConfig()
    );

    // Replace temporary item with backend response
    setCart(prevCart =>
      prevCart.map(item =>
        item.product.productID === product.productID ? response.data : item
      )
    );
  } catch (error) {
    console.error("Failed to add to cart:", error);
    await fetchCart(); // rollback
  }
};

  const increaseQuantity = async (cartItemId) => {
    try {
      // Optimistically update the local state for immediate feedback
      setCart(prevCart =>
        prevCart.map(item =>
          item.id === cartItemId ? { ...item, quantity: item.quantity + 1 } : item
        )
      );
      setCountItem(prevCount => prevCount + 1);

      // Make the backend API call to sync the change
      await axios.put(
        `http://localhost:8000/api/cart/increase/${cartItemId}/`,
        {},
        getAxiosConfig()
      );

    } catch (error) {
      console.error("Failed to increase quantity:", error);
      // On failure, roll back the state change
      await fetchCart();
    }
  };

  const decreaseQuantity = async (cartItemId) => {
    try {
      // Optimistically update the local state
      setCart(prevCart =>
        prevCart
          .map(item =>
            item.id === cartItemId ? { ...item, quantity: item.quantity - 1 } : item
          )
          .filter(item => item.quantity > 0)
      );
      setCountItem(prevCount => prevCount - 1);

      // Make the backend API call to sync the change
      await axios.put(
        `http://localhost:8000/api/cart/decrease/${cartItemId}/`,
        {},
        getAxiosConfig()
      );

    } catch (error) {
      console.error("Failed to decrease quantity:", error);
      // On failure, roll back the state change
      await fetchCart();
    }
  };

  const removeFromCart = async (cartItemId) => {
    try {
      // Get the item to know its quantity for the counter
      const itemToRemove = cart.find(item => item.id === cartItemId);
      if (itemToRemove) {
        setCountItem(prevCount => prevCount - itemToRemove.quantity);
      }
      
      // Optimistically update the local state for immediate feedback
      setCart(prevCart => prevCart.filter(item => item.id !== cartItemId));

      // Make the backend API call to sync the change
      await axios.delete(
        `http://localhost:8000/api/cart/remove/${cartItemId}/`,
        getAxiosConfig()
      );

    } catch (error) {
      console.error("Failed to remove item:", error);
      // On failure, roll back the state change
      await fetchCart();
    }
  };

  const clearCart = async () => {
    try {
      // Optimistically update the local state
      setCart([]);
      setCountItem(0);

      // Make the backend API call to sync the change
      await axios.delete("http://localhost:8000/api/cart/clear/", getAxiosConfig());
      
    } catch (error) {
      console.error("Failed to clear cart:", error);
      // On failure, roll back the state change
      await fetchCart();
    }
  };

  // Calculate total bill
  const Bill = cart.reduce(
    (total, item) => total + (item.quantity * item.product.price),
    0
  );

  return (
    <CartContext.Provider
      value={{
        setToken,
        setCountItem,
        fetchCart,
        setCart,
        cart,
        addToCart,
        increaseQuantity,
        decreaseQuantity,
        removeFromCart,
        clearCart,
        countItem, // Changed from countitem to countItem for consistency
        Bill,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
