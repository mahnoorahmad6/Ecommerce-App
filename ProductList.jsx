import { useEffect, useState } from "react";
import axios from "axios";
import "../styles/ProductList.css";
import { Link } from "react-router-dom";
import { useCart } from "../components/CartContents";

function ProductList() {
  const [products, setProducts] = useState([]);
  const { addToCart } = useCart();

  useEffect(() => {
    axios
      .get("http://localhost:8000/api/products/")
      .then((res) => setProducts(res.data))
      .catch((err) => console.error(err));
  }, []);

  return (
    <div className="product-list">
      {products.map((product) => (
        <div key={product.productID} className="product-card">
          <Link to={`/product/${product.productID}/`}>
            <img
              src={
                product.image
                  ? `http://localhost:8000${product.image}`
                  : "https://via.placeholder.com/300x200?text=No+Image"
              }
              alt={product.title}
              className="product-image"
            />
            <div className="product-info">
              <h2 className="product-title">{product.title}</h2>
              <p className="product-description">{product.description}</p>
              {!product.is_quotable && (
                <p className="product-price">${product.price}</p>
              )}
            </div>
          </Link>
          <button className="product-btn" onClick={() => addToCart(product)}>
            {product.is_quotable ? "Request Quote" : "Buy"}
          </button>
        </div>
      ))}
    </div>
  );
}

export default ProductList;