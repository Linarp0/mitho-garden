import React, { useEffect, useState } from 'react';
import { menuAPI, resolveImage } from '../../services/api';

const EMPTY_FORM = {
  name: '', description: '', price: '', category: 'main',
  isVegetarian: true, isSpicy: false, isFeatured: false, imageFile: null,
};

const MenuManagement = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    const res = await menuAPI.getAll();
    if (res.success) setItems(res.items);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
  };

  const openEdit = (item) => {
    setEditingId(item._id);
    setForm({
      name: item.name, description: item.description, price: item.price, category: item.category,
      isVegetarian: item.isVegetarian, isSpicy: item.isSpicy, isFeatured: item.isFeatured, imageFile: null,
    });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const fd = new FormData();
    fd.append('name', form.name);
    fd.append('description', form.description);
    fd.append('price', form.price);
    fd.append('category', form.category);
    fd.append('isVegetarian', form.isVegetarian);
    fd.append('isSpicy', form.isSpicy);
    fd.append('isFeatured', form.isFeatured);
    if (form.imageFile) fd.append('image', form.imageFile);

    const res = editingId ? await menuAPI.update(editingId, fd) : await menuAPI.create(fd);
    setSaving(false);
    if (res.success) {
      setShowForm(false);
      load();
    } else {
      alert(res.message || 'Failed to save item');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this menu item?')) return;
    await menuAPI.remove(id);
    load();
  };

  const handleToggle = async (id) => {
    await menuAPI.toggleAvailability(id);
    load();
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-garden-800">Menu Management</h1>
        <button onClick={openCreate} className="btn-primary px-4 py-2 rounded-md font-medium">+ Add Dish</button>
      </div>

      {loading ? (
        <p className="text-gray-500">Loading...</p>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((item) => (
            <div key={item._id} className="bg-white rounded-xl border border-garden-50 shadow-sm overflow-hidden">
              <div className="h-32 bg-garden-100">
                {item.image && <img src={resolveImage(item.image)} alt={item.name} className="w-full h-full object-cover" />}
              </div>
              <div className="p-4">
                <div className="flex justify-between items-start">
                  <h3 className="font-semibold text-garden-800">{item.name}</h3>
                  <span className="text-sm font-bold text-garden-700">Rs. {item.price}</span>
                </div>
                <p className="text-xs text-gray-500 mt-1 capitalize">{item.category} {item.isFeatured && '· ⭐ Featured'}</p>
                <div className="flex gap-2 mt-3">
                  <button onClick={() => openEdit(item)} className="flex-1 text-xs border border-garden-200 rounded-md py-1.5 hover:bg-garden-50">Edit</button>
                  <button onClick={() => handleToggle(item._id)} className={`flex-1 text-xs rounded-md py-1.5 ${item.isAvailable ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                    {item.isAvailable ? 'Available' : 'Unavailable'}
                  </button>
                  <button onClick={() => handleDelete(item._id)} className="flex-1 text-xs border border-red-200 text-red-600 rounded-md py-1.5 hover:bg-red-50">Delete</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-bold text-garden-800 mb-4">{editingId ? 'Edit Dish' : 'Add Dish'}</h3>
            <form onSubmit={handleSubmit} className="space-y-3">
              <input required placeholder="Dish name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full border border-garden-200 rounded-md px-3 py-2" />
              <textarea placeholder="Description" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full border border-garden-200 rounded-md px-3 py-2" />
              <div className="flex gap-3">
                <input required type="number" min="0" placeholder="Price (Rs.)" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })}
                  className="flex-1 border border-garden-200 rounded-md px-3 py-2" />
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="flex-1 border border-garden-200 rounded-md px-3 py-2">
                  <option value="starter">Starter</option>
                  <option value="main">Main</option>
                  <option value="dessert">Dessert</option>
                  <option value="beverage">Beverage</option>
                  <option value="combo">Combo</option>
                </select>
              </div>
              <div className="flex gap-4 text-sm">
                <label className="flex items-center gap-1.5">
                  <input type="checkbox" checked={form.isVegetarian} onChange={(e) => setForm({ ...form, isVegetarian: e.target.checked })} /> Veg
                </label>
                <label className="flex items-center gap-1.5">
                  <input type="checkbox" checked={form.isSpicy} onChange={(e) => setForm({ ...form, isSpicy: e.target.checked })} /> Spicy
                </label>
                <label className="flex items-center gap-1.5">
                  <input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} /> Featured
                </label>
              </div>
              <div>
                <label className="text-sm text-garden-800">Photo (optional)</label>
                <input type="file" accept="image/*" onChange={(e) => setForm({ ...form, imageFile: e.target.files[0] })} className="w-full text-sm mt-1" />
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 border border-garden-200 rounded-md py-2 text-garden-800">Cancel</button>
                <button type="submit" disabled={saving} className="flex-1 btn-primary rounded-md py-2 disabled:opacity-60">
                  {saving ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MenuManagement;
