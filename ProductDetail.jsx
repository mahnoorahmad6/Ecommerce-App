import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import "../styles/ProductDetails.css";
import { useCart } from "../components/CartContents";

const ProductDetail = () => {
  const 
{
  addToCart
}=useCart()


  const { id } = useParams();
  const [product, setProduct] = useState(null);

  useEffect(() => {
    axios.get(`http://localhost:8000/api/products/${id}/`)
      .then(res => setProduct(res.data))
      .catch(err => console.error(err));
  }, [id]);

  if (!product) return <p>Loading...</p>;

  return (
    <div className="product-detail-container">
      <img
        src={product.image ? `http://localhost:8000${product.image}` : "https://via.placeholder.com/600x400?text=No+Image"}
        alt={product.title}
        className="product-detail-image img"
      />
      <div className="product-detail-info">
        <h1 className="product-detail-title">{product.title}</h1>
        <p className="product-detail-description">{product.description}</p>
        <p className="product-detail-price">${product.price}</p>
        <button className="btn-add-to-cart" onClick={() => addToCart(product)}>
          {product.is_quotable ? "Request a Quote" : "Buy Now"}
        </button>
      </div>
    </div>
  );
};

export default ProductDetail;
