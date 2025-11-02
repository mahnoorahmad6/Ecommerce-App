import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import axios from "axios";

const ProductCRUD = () => {
  const { register, handleSubmit, reset, setValue } = useForm();
  const [products, setProducts] = useState([]);
  const [editingId, setEditingId] = useState(false);
  const [currentImage, setCurrentImage] = useState(null); // Use a dedicated state for the image preview

  // Fetch all products
  const fetchProducts = async () => {
    try {
      const res = await axios.get("http://localhost:8000/api/products/");
      setProducts(res.data);
    } catch (error) {
      console.error("Failed to fetch products:", error);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const startEdit = (product) => {
    setEditingId(product.productID);
    setValue("title", product.title);
    setValue("price", product.price);
    setValue("description", product.description);
    setValue("is_quotable", product.is_quotable);
    setCurrentImage(product.image); // Set the image state for preview
  };

  const onSubmit = async (data) => {
    try {
      const formData = new FormData();
      formData.append("title", data.title);
      formData.append("description", data.description);
      if (data.image && data.image.length > 0) {
        formData.append("image", data.image[0]);
      }
      formData.append("is_quotable", data.is_quotable ? "true" : "false");
      formData.append("price", data.price);

      if (!editingId) {
        const res = await axios.post("http://localhost:8000/api/products/", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        setProducts((prev) => [...prev, res.data]);
      } else {
        const res = await axios.patch(`http://localhost:8000/api/products/${editingId}/`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        setProducts((prev) =>
          prev.map((prod) => (prod.productID === editingId ? res.data : prod))
        );
        setEditingId(false);
      }
      reset();
      setCurrentImage(null); // Clear the image state after submit
    } catch (error) {
      console.error("Error adding/updating product:", error);
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`http://localhost:8000/api/products/${id}/`);
      if (editingId === id) {
        setEditingId(null);
        reset();
      }
      fetchProducts();
    } catch (error) {
      console.error("Failed to delete product:", error);
    }
  };

  const cancelEdit = () => {
    setEditingId(false);
    reset();
    setCurrentImage(null); // Clear the image state
  };

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h2 className="text-2xl font-bold mb-4">
        {editingId ? "Edit Product" : "Add Product"}
      </h2>

      <form onSubmit={handleSubmit(onSubmit)} className="mb-6 space-y-4" encType="multipart/form-data">
        <div>
          <label className="block mb-1 font-semibold">Title</label>
          <input
            {...register("title", { required: true })}
            type="text"
            className="border p-2 w-full rounded"
            placeholder="Product Title"
          />
        </div>
        <div>
          <label className="block mb-1 font-semibold">Description</label>
          <input
            {...register("description", { required: true })}
            type="text"
            className="border p-2 w-full rounded"
            placeholder="Product Description"
          />
        </div>
        <div>
          <label className="block mb-1 font-semibold">Image</label>
          {currentImage && ( // This is a conditional render. The image only appears when `currentImage` is not null.
            <img
              src={`http://localhost:8000${currentImage}`}
              alt="Product"
              className="mb-2 max-h-40"
            />
          )}
          <input
            {...register("image")} 
            type="file"
            accept="image/*"
            className="border p-2 w-full rounded"
           /* onChange={(e) => {
              // Update the preview when a new file is selected
              if (e.target.files && e.target.files[0]) {
                setCurrentImage(URL.createObjectURL(e.target.files[0]));
              } else {
                setCurrentImage(null); // Clear preview if no file is selected
              }
            }}*/
          />
        </div>
        <div className="flex items-center space-x-2">
          <input
            {...register("is_quotable")}
            type="checkbox"
            id="is_quotable"
            className="rounded"
          />
          <label htmlFor="is_quotable" className="font-semibold">
            Is Quotable
          </label>
        </div>
        <div>
          <label className="block mb-1 font-semibold">Price</label>
          <input
            {...register("price", { required: true, valueAsNumber: true })}
            type="number"
            step="0.01"
            className="border p-2 w-full rounded"
            placeholder="Product Price"
          />
        </div>
        <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded">
          {editingId ? "Update Product" : "Add Product"}
        </button>
        {editingId && (
          <button
            type="button"
            onClick={cancelEdit}
            className="ml-4 bg-gray-400 text-white px-4 py-2 rounded"
          >
            Cancel
          </button>
        )}
      </form>

      <h3 className="text-xl font-semibold mb-2">Products List</h3>
      <table className="w-full border-collapse border">
        <thead>
          <tr className="bg-gray-200">
            <th className="border px-3 py-2">ID</th>
            <th className="border px-3 py-2">Title</th>
            <th className="border px-3 py-2">Price</th>
            <th className="border px-3 py-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {products.length === 0 ? (
            <tr>
              <td colSpan="4" className="text-center p-4">
                No products found.
              </td>
            </tr>
          ) : (
            products.map((product) => (
              <tr key={product.productID}>
                <td className="border px-3 py-2">{product.productID}</td>
                <td className="border px-3 py-2">{product.title}</td>
                <td className="border px-3 py-2">${product.price.toFixed(2)}</td>
                <td className="border px-3 py-2 space-x-2">
                  <button
                    onClick={() => startEdit(product)}
                    className="bg-yellow-400 px-2 py-1 rounded"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(product.productID)}
                    className="bg-red-500 text-white px-2 py-1 rounded"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default ProductCRUD;