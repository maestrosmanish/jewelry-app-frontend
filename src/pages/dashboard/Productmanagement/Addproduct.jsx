import React, { useEffect, useMemo, useState } from "react";
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function Addproduct({
   userId = localStorage.getItem("userId"),
  
  onSubmitProduct,
}) { 
  // const [userId,setUserId] = useState(userId);
  const [form, setForm] = useState({
    name: "",
    description: "",
    overview: "",
    price: "",
    discount: 0,
    quantity: 0,
    status: "in-stock",
    images: [""],
    category: "",
    metalType: "",
    purity: "",
    weight: "",
    stoneDetails: [{ stoneType: "", carat: "", color: "", clarity: "" }],
    size: "",
    gender: "Unisex",
    occasion: ""
  });
 
  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const [subChildCategories, setSubChildCategories] = useState([]);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  
  const token = localStorage.getItem("adminToken") ;
  const baseUrl = import.meta.env.VITE_API_URL;

  // Categories load karo component load hote hi
  useEffect(() => {
    fetchCategories();
  }, []);

  // Load subcategories when category changes
  useEffect(() => {
    if (form.category) {
      fetchSubCategories(form.category);
      setForm(prev => ({ ...prev, subCategory: "", subChildCategory: "" }));
    } else {
      setSubCategories([]);
      setSubChildCategories([]);
    }
  }, [form.category]);

  // Load sub-child categories when subcategory changes
  useEffect(() => {
    if (form.subCategory) {
      fetchSubChildCategories(form.category, form.subCategory);
      setForm(prev => ({ ...prev, subChildCategory: "" }));
    } else {
      setSubChildCategories([]);
    }
  }, [form.subCategory]);

  const fetchCategories = () => {
    fetch(`${baseUrl}/category/get`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(result => setCategories(result))
      .catch(err => {
        console.error("Error:", err);
        toast.error("Categories Fetching Failed");
      });
  };

  const fetchSubCategories = (categoryId) => {
    const category = categories.find(cat => cat._id === categoryId);
    if (category && category.subCategories) {
      const activeSubCategories = category.subCategories.filter(
        subCat => !subCat.isDeleted
      );
      setSubCategories(activeSubCategories);
    }
  };

  const fetchSubChildCategories = (categoryId, subCategoryIndex) => {
    const category = categories.find(cat => cat._id === categoryId);
    if (category && category.subCategories[subCategoryIndex]) {
      const subCategory = category.subCategories[subCategoryIndex];
      const activeSubChildCategories = subCategory.subChildCategories.filter(
        childCat => !childCat.isDeleted
      );
      setSubChildCategories(activeSubChildCategories);
    }
  };

  // Live discounted price
  const discountedPrice = useMemo(() => {
    const priceNum = Number(form.price) || 0;
    const discNum = Number(form.discount) || 0;
    return Math.max(0, priceNum - (priceNum * discNum) / 100);
  }, [form.price, form.discount]);

  const stockMessage = useMemo(() => {
    const q = Number(form.quantity) || 0;
    if (q <= 0) return "Out of stock";
    if (q < 10) return `${q} left in stock`;
    return "In stock";
  }, [form.quantity]);

  const handleChange = (e) => {
  const { name, value } = e.target;
  setForm((p) => ({ ...p, [name]: value }));
};

const handleNumChange = (e) => {
  const { name, value } = e.target;
  const cleaned = value === "" ? "" : Number(value);
  setForm((p) => ({ ...p, [name]: cleaned }));
};

const handleImageChange = (idx, file) => {
  setForm((p) => {
    const arr = [...p.images];
    arr[idx] = file;
    return { ...p, images: arr };
  });
};

const handleStoneDetailChange = (idx, field, value) => {
  setForm((p) => {
    const newStoneDetails = [...p.stoneDetails];
    newStoneDetails[idx] = { ...newStoneDetails[idx], [field]: value };
    return { ...p, stoneDetails: newStoneDetails };
  });
};

const addImage = () =>
  setForm((p) => ({ ...p, images: [...p.images, null] }));

const removeImage = (idx) =>
  setForm((p) => ({ ...p, images: p.images.filter((_, i) => i !== idx) }));

const addStoneDetail = () =>
  setForm((p) => ({
    ...p,
    stoneDetails: [
      ...p.stoneDetails,
      { stoneType: "", carat: "", color: "", clarity: "" },
    ],
  })); 

const removeStoneDetail = (idx) =>
  setForm((p) => ({
    ...p,
    stoneDetails: p.stoneDetails.filter((_, i) => i !== idx),
  }));

const validate = () => {
  const e = {};
  if (!form.name?.trim()) e.name = "Product name is required";
  if (!form.description?.trim()) e.description = "Description is required";
  if (form.price === "" || Number(form.price) < 0) e.price = "Valid price is required";
  if (Number(form.discount) < 0 || Number(form.discount) > 100) e.discount = "Discount must be 0-100";
  if (Number(form.quantity) < 0) e.quantity = "Quantity cannot be negative";
  if (!userId) e.user = "User (seller) id missing";
  if (!form.category) e.category = "Category is required";
  if (!form.metalType) e.metalType = "Metal type is required";
  setErrors(e);
  return Object.keys(e).length === 0;
};

const handleSubmit = async (e) => {
  e.preventDefault();
  if (!validate()) {
    toast.error("Please fill all required fields correctly!");
    return;
  }

try {
  setSubmitting(true);

  const fd = new FormData();
  fd.append("name", form.name.trim());
  fd.append("description", form.description.trim());
  fd.append("overview", form.overview?.trim() || "");
  fd.append("price", Number(form.price));
  fd.append("discount", Number(form.discount) || 0);
  fd.append("quantity", Number(form.quantity) || 0);
  fd.append("status", form.status);
  fd.append("user", userId);
  fd.append("category", form.category);
  fd.append("metalType", form.metalType);
  fd.append("purity", form.purity);

  if (form.weight) {
    fd.append("weight", Number(form.weight));
  }

  fd.append("size", form.size);
  fd.append("gender", form.gender);
  fd.append("occasion", form.occasion);

  // Multiple images
  form.images.forEach((file) => {
    if (file) fd.append("images", file);
  });

  // Stone details (only non-empty)
  const validStones = form.stoneDetails.filter(
    (stone) => stone.stoneType || stone.carat || stone.color || stone.clarity
  );
  fd.append("stoneDetails", JSON.stringify(validStones));

  // Debug log
  for (let pair of fd.entries()) {
    console.log(pair[0], pair[1]);
  }

  const res = await fetch(`${baseUrl}/product/post`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` }, // 👈 Don't set Content-Type, fetch + FormData handle it
    body: fd,
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data?.message || "Product creation failed");
  }

  toast.success("Product successfully created!");

  // Reset form
  setForm({
    name: "",
    description: "",
    overview: "",
    price: "",
    discount: 0,
    quantity: 0,
    status: "in-stock",
    images: [null],
    category: "",
    metalType: "",
    purity: "",
    weight: "",
    stoneDetails: [{ stoneType: "", carat: "", color: "", clarity: "" }],
    size: "",
    gender: "Unisex",
    occasion: "",
  });
} catch (err) {
  console.error(err);
  toast.error(err.message || "Something went wrong!");
} finally {
  setSubmitting(false);
}}



  return (
    <div className="w-full">
      <ToastContainer position="top-right" autoClose={3000} />
      
      <div className="h-[calc(100vh-100px)] overflow-y-auto">
        <form onSubmit={handleSubmit} className="mx-auto w-full p-5 sm:p-8">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Add Jewelry Product</h2>

          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm text-gray-600 mb-1">Product Name *</label>
              <input name="name" value={form.name} onChange={handleChange} className="w-full border rounded-lg px-3 h-10 focus:outline-none" placeholder="Product name" />
              {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name}</p>}
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-1">Price (₹) *</label>
              <input type="number" name="price" value={form.price} onChange={handleNumChange} className="w-full border rounded-lg px-3 h-10 focus:outline-none" placeholder="0" min="0" step="0.01" />
              {errors.price && <p className="text-xs text-red-600 mt-1">{errors.price}</p>}
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-1">Discount (%)</label>
              <input type="number" name="discount" value={form.discount} onChange={handleNumChange} className="w-full border rounded-lg px-3 h-10 focus:outline-none" placeholder="0" min="0" max="100" />
              {errors.discount && <p className="text-xs text-red-600 mt-1">{errors.discount}</p>}
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-1">Quantity</label>
              <input type="number" name="quantity" value={form.quantity} onChange={handleNumChange} className="w-full border rounded-lg px-3 h-10 focus:outline-none" placeholder="0" min="0" />
              {errors.quantity && <p className="text-xs text-red-600 mt-1">{errors.quantity}</p>}
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-1">Status</label>
              <select name="status" value={form.status} onChange={handleChange} className="w-full border rounded-lg px-3 h-10 focus:outline-none bg-white">
                <option value="in-stock">In Stock</option>
                <option value="out-of-stock">Out of Stock</option>
                <option value="preorder">Preorder</option>
              </select>
            </div>
          </div>

          {/* Category Hierarchy */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div>
              <label className="block text-sm text-gray-600 mb-1">Category *</label>
              <select name="category" value={form.category} onChange={handleChange} className="w-full border rounded-lg px-3 h-10 focus:outline-none bg-white" required>
                <option value="">Select Category</option>
                {categories.filter(cat => !cat.isDeleted).map((c) => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
              {errors.category && <p className="text-xs text-red-600 mt-1">{errors.category}</p>}
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-1">Subcategory</label>
              <select name="subCategory" value={form.subCategory} onChange={handleChange} className="w-full border rounded-lg px-3 h-10 focus:outline-none bg-white" disabled={!form.category}>
                <option value="">Select Subcategory</option>
                {subCategories.map((subCat, index) => (
                  <option key={index} value={index}>{subCat.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-1">Sub-child Category</label>
              <select name="subChildCategory" value={form.subChildCategory} onChange={handleChange} className="w-full border rounded-lg px-3 h-10 focus:outline-none bg-white" disabled={!form.subCategory}>
                <option value="">Select Sub-child Category</option>
                {subChildCategories.map((childCat, index) => (
                  <option key={index} value={index}>{childCat.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Jewelry Specific Fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm text-gray-600 mb-1">Metal Type *</label>
              <select name="metalType" value={form.metalType} onChange={handleChange} className="w-full border rounded-lg px-3 h-10 focus:outline-none bg-white" required>
                <option value="">Select Metal Type</option>
                <option value="Gold">Gold</option>
                <option value="Silver">Silver</option>
                <option value="Platinum">Platinum</option>
                <option value="Diamond">Diamond</option>
                <option value="Other">Other</option>
              </select>
              {errors.metalType && <p className="text-xs text-red-600 mt-1">{errors.metalType}</p>}
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-1">Purity</label>
              <input name="purity" value={form.purity} onChange={handleChange} className="w-full border rounded-lg px-3 h-10 focus:outline-none" placeholder="e.g., 24K, 18K, Sterling" />
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-1">Weight (grams)</label>
              <input type="number" name="weight" value={form.weight} onChange={handleNumChange} className="w-full border rounded-lg px-3 h-10 focus:outline-none" placeholder="0" min="0" step="0.01" />
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-1">Size</label>
              <input name="size" value={form.size} onChange={handleChange} className="w-full border rounded-lg px-3 h-10 focus:outline-none" placeholder="e.g., 18, Medium, 10" />
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-1">Gender</label>
              <select name="gender" value={form.gender} onChange={handleChange} className="w-full border rounded-lg px-3 h-10 focus:outline-none bg-white">
                <option value="Men">Men</option>
                <option value="Women">Women</option>
                <option value="Unisex">Unisex</option>
                <option value="Kids">Kids</option>
              </select>
            </div>

            <div>
  <label className="block text-sm text-gray-600 mb-1">Occasion</label>
  <select
    name="occasion"
    value={form.occasion}
    onChange={handleChange}
    className="w-full border rounded-lg px-3 h-10 focus:outline-none"
  >
          <option value="">Select Occasion</option>
          <option value="wedding">Wedding</option>
          <option value="engagement">Engagement</option>
          <option value="anniversary">Anniversary</option>
          <option value="birthday">Birthday</option>
          <option value="festival">Festival</option>
          <option value="valentine">Valentine’s Day</option>
          <option value="mothersday">Mother’s Day</option>
          <option value="fathersday">Father’s Day</option>
          <option value="babyshower">Baby Shower</option>
          <option value="graduation">Graduation</option>
          <option value="party">Party / Special Event</option>
          <option value="dailywear">Daily Wear</option>
          <option value="corporate">Corporate / Office Wear</option>
          <option value="gift">Gift</option>
        </select>
      </div>

          </div>

          {/* Stone Details */}
          <div className="mb-6">
            <label className="block text-sm text-gray-600 mb-2">Stone Details</label>
            {form.stoneDetails.map((stone, idx) => (
              <div key={idx} className="grid grid-cols-1 md:grid-cols-4 gap-2 mb-3 p-3 border rounded-lg">
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Stone Type</label>
                  <input value={stone.stoneType} onChange={(e) => handleStoneDetailChange(idx, 'stoneType', e.target.value)} className="w-full border rounded px-2 py-1 text-sm" placeholder="Diamond, Ruby, etc." />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Carat</label>
                  <input type="number" value={stone.carat} onChange={(e) => handleStoneDetailChange(idx, 'carat', e.target.value)} className="w-full border rounded px-2 py-1 text-sm" placeholder="0.0" min="0" step="0.01" />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Color</label>
                  <input value={stone.color} onChange={(e) => handleStoneDetailChange(idx, 'color', e.target.value)} className="w-full border rounded px-2 py-1 text-sm" placeholder="Color" />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Clarity</label>
                  <input value={stone.clarity} onChange={(e) => handleStoneDetailChange(idx, 'clarity', e.target.value)} className="w-full border rounded px-2 py-1 text-sm" placeholder="Clarity" />
                </div>
                {form.stoneDetails.length > 1 && (
                  <button type="button" onClick={() => removeStoneDetail(idx)} className="text-red-500 text-xs mt-2">Remove</button>
                )}
              </div>
            ))}
            <button type="button" onClick={addStoneDetail} className="text-blue-500 text-sm">+ Add Stone Details</button>
          </div>

          {/* Description */}
          <div className="mb-6">
            <label className="block text-sm text-gray-600 mb-1">Description *</label>
            <textarea name="description" value={form.description} onChange={handleChange} className="w-full border rounded-lg px-3 py-2 min-h-[100px] focus:outline-none" placeholder="Full product description" />
            {errors.description && <p className="text-xs text-red-600 mt-1">{errors.description}</p>}
          </div>

          {/* Overview */}
          <div className="mb-6">
            <label className="block text-sm text-gray-600 mb-1">Overview</label>
            <textarea name="overview" value={form.overview} onChange={handleChange} className="w-full border rounded-lg px-3 py-2 min-h-[80px] focus:outline-none" placeholder="Short product summary" />
          </div>

          {/* Images */}
             <div className="mb-6">
              <label className="block text-sm text-gray-600 mb-2">Product Images</label>

              {form.images.map((file, idx) => (
                <div key={idx} className="flex items-center gap-2 mb-2">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageChange(idx, e.target.files[0])}
                    className="flex-1 border rounded-lg px-3 py-2 focus:outline-none"
                  />

                  {file && (
                    <span className="text-xs text-gray-500 truncate w-32">
                      {file.name}
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => removeImage(idx)}
                    className="px-3 rounded-lg border text-red-600"
                    disabled={form.images.length === 1}
                  >
                    Remove
                  </button>
                </div>
              ))}

              <button
                type="button"
                onClick={addImage}
                className="mt-1 px-3 py-2 rounded-lg border"
              >
                + Add Image
              </button>
            </div>


          {/* Live Preview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="p-3 rounded-lg border bg-gray-50">
              <div className="text-xs text-gray-500">Discounted Price</div>
              <div className="text-lg font-semibold">₹ {discountedPrice.toFixed(2)}</div>
            </div>
            <div className="p-3 rounded-lg border bg-gray-50">
              <div className="text-xs text-gray-500">Stock Status</div>
              <div className="text-lg font-semibold">{stockMessage}</div>
            </div>
            <div className="p-3 rounded-lg border bg-gray-50">
              <div className="text-xs text-gray-500">Seller ID</div>
              <div className="text-sm break-all">{userId}</div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <button type="submit" disabled={submitting} className="px-5 h-10 rounded-lg bg-blue-600 text-white disabled:opacity-60">
              {submitting ? "Saving..." : "Save Product"}
            </button>
            <button type="button" onClick={() => setForm({
              name: "", description: "", overview: "", price: "", discount: 0, quantity: 0, status: "in-stock",
              images: [""], category: "", metalType: "", purity: "", weight: "", stoneDetails: [{ stoneType: "", carat: "", color: "", clarity: "" }],
              size: "", gender: "Unisex", occasion: ""
            })} className="px-5 h-10 rounded-lg border">
              Reset
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}