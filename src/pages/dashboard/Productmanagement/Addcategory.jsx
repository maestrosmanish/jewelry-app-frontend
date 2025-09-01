import React, { useState, useEffect } from "react";
import { FaTrash, FaEdit, FaPlus, FaMinus, FaUndo } from "react-icons/fa";
import { toast } from "react-toastify";

const Addcategory = () => {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
  });
  
  const [subCategoryForm, setSubCategoryForm] = useState({
    name: "",
    parentCategory: "",
  });
  
  const [subChildCategoryForm, setSubChildCategoryForm] = useState({
    name: "",
    parentSubCategory: "",
  });

  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [editingCategory, setEditingCategory] = useState(null);
  const [expandedCategories, setExpandedCategories] = useState({});
  const [expandedSubCategories, setExpandedSubCategories] = useState({});
  const [showDeleted, setShowDeleted] = useState(false);

  const token = localStorage.getItem("adminToken");
  const baseUrl = import.meta.env.VITE_API_URL;

  useEffect(() => {
    fetchCategories();
  }, [showDeleted]);

  const fetchCategories = () => {
    const url = `${baseUrl}/category/get${showDeleted ? '?includeDeleted=true' : ''}`;
    
    fetch(url, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
      .then(res => res.json())
      .then(result => setCategories(result))
      .catch(err => console.error("Error:", err));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubCategoryChange = (e) => {
    const { name, value } = e.target;
    setSubCategoryForm({ ...subCategoryForm, [name]: value });
  };

  const handleSubChildCategoryChange = (e) => {
    const { name, value } = e.target;
    setSubChildCategoryForm({ ...subChildCategoryForm, [name]: value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    fetch(`${baseUrl}/category/post`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ 
        name: formData.name,
        description: formData.description 
      })
    })
      .then(res => res.json())
      .then(result => {
        if (result.message) {
          fetchCategories();
          setFormData({ name: "", description: "" });
        } else {
          toast.error("Error creating category");
        }
      })
      .catch(err => {
        console.error("Error:", err);
        toast.error("Error creating category");
      });
  };

  const handleSubCategorySubmit = (e) => {
    e.preventDefault();
    
    if (!subCategoryForm.parentCategory) {
      toast.warning("Please select a parent category");
      return;
    }
    
    fetch(`${baseUrl}/category/${subCategoryForm.parentCategory}/subcategory`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ name: subCategoryForm.name })
    })
      .then(res => res.json())
      .then(result => {
        if (result.message) {
        
          fetchCategories();
          setSubCategoryForm({ name: "", parentCategory: "" });
        } else {
          toast("Error creating subcategory");
        }
      })
      .catch(err => {
        console.error("Error:", err);
        toast.error("Error creating subcategory");
      });
  };

  const handleSubChildCategorySubmit = (e) => {
    e.preventDefault();
    
    if (!subChildCategoryForm.parentSubCategory) {
      toast("Please select a parent subcategory");
      return;
    }
    
    // Extract category ID and subcategory index from the combined value
    const [categoryId, subCategoryIndex] = subChildCategoryForm.parentSubCategory.split('-');
    
    fetch(`${baseUrl}/category/${categoryId}/subcategory/${subCategoryIndex}/subchild`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ name: subChildCategoryForm.name })
    })
      .then(res => res.json())
      .then(result => {
        if (result.message) {
         toast(result.message)
          fetchCategories();
          console.log(result);
          setSubChildCategoryForm({ name: "", parentSubCategory: "" });
        } else {
          toast("Error creating sub-child category");
        }
      })
      .catch(err => {
        console.error("Error:", err);
        toast("Error creating sub-child category");
      });
  };

  const toggleCategory = (categoryId) => {
    setExpandedCategories(prev => ({
      ...prev,
      [categoryId]: !prev[categoryId]
    }));
  };

  const toggleSubCategory = (categoryId, subCategoryIndex) => {
    const key = `${categoryId}-${subCategoryIndex}`;
    setExpandedSubCategories(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const handleDelete = (categoryId, type, parentId = null, index = null) => {
    if (!window.confirm("Are you sure you want to delete this?")) return;
    
    let url = `${baseUrl}/category/${categoryId}`;
    
    if (type === 'subcategory') {
      url = `${baseUrl}/category/${parentId}/subcategory/${index}`;
    } else if (type === 'subchild') {
      const [catId, subIndex] = parentId.split('-');
      url = `${baseUrl}/category/${catId}/subcategory/${subIndex}/subchild/${index}`;
    }
    
    fetch(url, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
      .then(res => res.json())
      .then(result => {
        if (result.message) {
          toast(result.message);
          fetchCategories();
        } else {
          toast("Error deleting");
        }
      })
      .catch(err => {
        console.error("Error:", err);
        toast("Error deleting");
      });
  };

  const handleRestore = (categoryId, type, parentId = null, index = null) => {
    if (!window.confirm("Are you sure you want to restore this?")) return;
    
    let url = `${baseUrl}/category/${categoryId}/restore`;
    
    if (type === 'subcategory') {
      url = `${baseUrl}/category/${parentId}/subcategory/${index}/restore`;
    } else if (type === 'subchild') {
      const [catId, subIndex] = parentId.split('-');
      url = `${baseUrl}/category/${catId}/subcategory/${subIndex}/subchild/${index}/restore`;
    }
    
    fetch(url, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
      .then(res => res.json())
      .then(result => {
        if (result.message) {
          toast(result.message);
          fetchCategories();
        } else {
          toast("Error restoring");
        }
      })
      .catch(err => {
        console.error("Error:", err);
        toast("Error restoring");
      });
  };

  const handleUpdateCategory = (e) => {
    e.preventDefault();
    
    if (!editingCategory) return;
    
    fetch(`${baseUrl}/category/${editingCategory}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ 
        name: formData.name,
        description: formData.description 
      })
    })
      .then(res => res.json())
      .then(result => {
        if (result.message) {
          toast(result.message);
          fetchCategories();
          setEditingCategory(null);
          setFormData({ name: "", description: "" });
        } else {
          toast("Error updating category");
        }
      })
      .catch(err => {
        console.error("Error:", err);
        toast("Error updating category");
      });
  };

  // Filter categories for search
  const filteredCategories = categories.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    (c.subCategories && c.subCategories.some(sc => 
      sc.name.toLowerCase().includes(search.toLowerCase()) ||
      (sc.subChildCategories && sc.subChildCategories.some(scc => 
        scc.name.toLowerCase().includes(search.toLowerCase())
      ))
    ))
  );

  return (
    <div className="w-full overflow-y-auto p-6 mt-4">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Category Management</h1>

      {/* Toggle Deleted View */}
      <div className="mb-4">
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={showDeleted}
            onChange={() => setShowDeleted(!showDeleted)}
            className="mr-2"
          />
          Show Deleted Categories
        </label>
      </div>

      {/* Main Category Form */}
      <div className="bg-white p-4 rounded-lg shadow-md mb-6">
        <h2 className="text-xl font-semibold text-gray-700 mb-4">
          {editingCategory ? "Edit Category" : "Add New Category"}
        </h2>
        <form onSubmit={editingCategory ? handleUpdateCategory : handleSubmit} className="grid grid-cols-1 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              Category Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter category name"
              required
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Enter category description"
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500"
            ></textarea>
          </div>
          <div>
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg"
            >
              {editingCategory ? "Update Category" : "Save Category"}
            </button>
            {editingCategory && (
              <button
                type="button"
                onClick={() => {
                  setEditingCategory(null);
                  setFormData({ name: "", description: "" });
                }}
                className="ml-2 bg-gray-500 hover:bg-gray-600 text-white font-semibold py-2 px-4 rounded-lg"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Subcategory Form */}
      <div className="bg-white p-4 rounded-lg shadow-md mb-6">
        <h2 className="text-xl font-semibold text-gray-700 mb-4">Add Subcategory</h2>
        <form onSubmit={handleSubCategorySubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              Parent Category <span className="text-red-500">*</span>
            </label>
            <select
              name="parentCategory"
              value={subCategoryForm.parentCategory}
              onChange={handleSubCategoryChange}
              required
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select Parent Category</option>
              {categories.filter(cat => !cat.isDeleted).map(category => (
                <option key={category._id} value={category._id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              Subcategory Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="name"
              value={subCategoryForm.name}
              onChange={handleSubCategoryChange}
              placeholder="Enter subcategory name"
              required
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="md:col-span-2">
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg"
            >
              Save Subcategory
            </button>
          </div>
        </form>
      </div>

      {/* Sub-child Category Form */}
      <div className="bg-white p-4 rounded-lg shadow-md mb-6">
        <h2 className="text-xl font-semibold text-gray-700 mb-4">Add Sub-child Category</h2>
        <form onSubmit={handleSubChildCategorySubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              Parent Subcategory <span className="text-red-500">*</span>
            </label>
            <select
              name="parentSubCategory"
              value={subChildCategoryForm.parentSubCategory}
              onChange={handleSubChildCategoryChange}
              required
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select Parent Subcategory</option>
              {categories.filter(cat => !cat.isDeleted).map(category => 
                category.subCategories && category.subCategories
                  .filter(subCat => !subCat.isDeleted)
                  .map((subCat, index) => (
                    <option key={`${category._id}-${index}`} value={`${category._id}-${index}`}>
                      {category.name} → {subCat.name}
                    </option>
                  ))
              )}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              Sub-child Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="name"
              value={subChildCategoryForm.name}
              onChange={handleSubChildCategoryChange}
              placeholder="Enter sub-child category name"
              required
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="md:col-span-2">
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg"
            >
              Save Sub-child Category
            </button>
          </div>
        </form>
      </div>

      {/* Categories Table */}
      <div className="bg-white shadow-md rounded-lg p-4 w-full overflow-x-auto">
        <div className="flex justify-between items-center mb-4">
          <div>
            <label className="mr-2 text-sm text-gray-600">Show</label>
            <select className="border rounded px-2 py-1 text-sm">
              <option>10</option>
              <option>25</option>
              <option>50</option>
            </select>
            <span className="ml-2 text-sm text-gray-600">entries</span>
          </div>

          <div>
            <input
              type="text"
              placeholder="Search..."
              className="border px-3 py-1 rounded-lg text-sm"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* Hierarchical Category List */}
        <div className="border border-gray-200 rounded-lg overflow-hidden">
          <div className="grid grid-cols-12 bg-gray-100 p-2 font-semibold">
            <div className="col-span-5">Name</div>
            <div className="col-span-3">Type</div>
            <div className="col-span-4 text-center">Actions</div>
          </div>
          
          {filteredCategories.length === 0 ? (
            <div className="p-4 text-center text-gray-500">No categories found</div>
          ) : (
            filteredCategories.map(category => (
              <div key={category._id}>
                {/* Main Category Row */}
                <div className={`grid grid-cols-12 p-2 border-b hover:bg-gray-50 ${category.isDeleted ? 'bg-red-50' : ''}`}>
                  <div className="col-span-5 flex items-center">
                    {category.subCategories && category.subCategories.length > 0 && (
                      <button 
                        onClick={() => toggleCategory(category._id)}
                        className="mr-2 text-gray-500"
                      >
                        {expandedCategories[category._id] ? <FaMinus /> : <FaPlus />}
                      </button>
                    )}
                    {category.name}
                    {category.isDeleted && <span className="ml-2 text-xs text-red-500">(Deleted)</span>}
                  </div>
                  <div className="col-span-3">Main Category</div>
                  <div className="col-span-4 flex justify-center gap-2">
                    {!category.isDeleted ? (
                      <>
                        <button 
                          className="text-blue-500 hover:text-blue-700"
                          onClick={() => {
                            setEditingCategory(category._id);
                            setFormData({ name: category.name, description: category.description || "" });
                          }}
                        >
                          <FaEdit />
                        </button>
                        <button 
                          className="text-red-500 hover:text-red-700"
                          onClick={() => handleDelete(category._id, 'category')}
                        >
                          <FaTrash />
                        </button>
                      </>
                    ) : (
                      <button 
                        className="text-green-500 hover:text-green-700"
                        onClick={() => handleRestore(category._id, 'category')}
                      >
                        <FaUndo />
                      </button>
                    )}
                  </div>
                </div>
                
                {/* Subcategories */}
                {expandedCategories[category._id] && category.subCategories && category.subCategories.map((subCat, subIndex) => (
                  <div key={`${category._id}-${subIndex}`}>
                    <div className={`grid grid-cols-12 p-2 border-b hover:bg-gray-50 ${subCat.isDeleted ? 'bg-red-50' : 'bg-gray-50'}`}>
                      <div className="col-span-5 flex items-center pl-8">
                        {subCat.subChildCategories && subCat.subChildCategories.length > 0 && (
                          <button 
                            onClick={() => toggleSubCategory(category._id, subIndex)}
                            className="mr-2 text-gray-500"
                          >
                            {expandedSubCategories[`${category._id}-${subIndex}`] ? <FaMinus /> : <FaPlus />}
                          </button>
                        )}
                        {subCat.name}
                        {subCat.isDeleted && <span className="ml-2 text-xs text-red-500">(Deleted)</span>}
                      </div>
                      <div className="col-span-3">Subcategory</div>
                      <div className="col-span-4 flex justify-center gap-2">
                        {!subCat.isDeleted ? (
                          <button 
                            className="text-red-500 hover:text-red-700"
                            onClick={() => handleDelete(category._id, 'subcategory', category._id, subIndex)}
                          >
                            <FaTrash />
                          </button>
                        ) : (
                          <button 
                            className="text-green-500 hover:text-green-700"
                            onClick={() => handleRestore(category._id, 'subcategory', category._id, subIndex)}
                          >
                            <FaUndo />
                          </button>
                        )}
                      </div>
                    </div>
                    
                    {/* Sub-child Categories */}
                    {expandedSubCategories[`${category._id}-${subIndex}`] && subCat.subChildCategories && subCat.subChildCategories.map((subChild, childIndex) => (
                      <div key={`${category._id}-${subIndex}-${childIndex}`} className={`grid grid-cols-12 p-2 border-b hover:bg-gray-50 ${subChild.isDeleted ? 'bg-red-50' : 'bg-gray-100'}`}>
                        <div className="col-span-5 pl-16">
                          {subChild.name}
                          {subChild.isDeleted && <span className="ml-2 text-xs text-red-500">(Deleted)</span>}
                        </div>
                        <div className="col-span-3">Sub-child Category</div>
                        <div className="col-span-4 flex justify-center gap-2">
                          {!subChild.isDeleted ? (
                            <button 
                              className="text-red-500 hover:text-red-700"
                              onClick={() => handleDelete(
                                category._id, 
                                'subchild', 
                                `${category._id}-${subIndex}`, 
                                childIndex
                              )}
                            >
                              <FaTrash />
                            </button>
                          ) : (
                            <button 
                              className="text-green-500 hover:text-green-700"
                              onClick={() => handleRestore(
                                category._id, 
                                'subchild', 
                                `${category._id}-${subIndex}`, 
                                childIndex
                              )}
                            >
                              <FaUndo />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            ))
          )}
        </div>

        {/* Pagination */}
        <div className="flex justify-between items-center mt-4 text-sm text-gray-600">
          <p>
            Showing {filteredCategories.length} of {categories.length} entries
          </p>
          <div className="flex gap-2">
            <button className="px-3 py-1 border rounded">Previous</button>
            <button className="px-3 py-1 border rounded bg-blue-500 text-white">
              1
            </button>
            <button className="px-3 py-1 border rounded">Next</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Addcategory;