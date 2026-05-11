'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { Plus, Search, Edit2, Trash2, Eye, EyeOff, Star, ChevronLeft, Loader2, X, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import { createClient } from '@/lib/supabase/client';
import { formatCurrency, cn } from '@/lib/utils';
import type { Product, Category } from '@/types';

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editProduct, setEditProduct] = useState<Partial<Product> | null>(null);
  const [saving, setSaving] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState('');

  const supabase = createClient();

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    const [{ data: prods }, { data: cats }] = await Promise.all([
      supabase.from('products').select('*, category:categories(*)').order('sort_order'),
      supabase.from('categories').select('*').eq('is_active', true),
    ]);
    if (prods) setProducts(prods as Product[]);
    if (cats) setCategories(cats as Category[]);
    setLoading(false);
  };

  const openCreate = () => {
    setEditProduct({ is_available: true, is_vegetarian: false, is_spicy: false, is_featured: false, is_popular: false, spice_level: 0, prep_time_min: 30, customizations: [], images: [], ingredients: [], allergens: [] });
    setImagePreview('');
    setImageFile(null);
    setShowModal(true);
  };

  const openEdit = (product: Product) => {
    setEditProduct({ ...product });
    setImagePreview(product.image_url ?? '');
    setImageFile(null);
    setShowModal(true);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const uploadImage = async (file: File): Promise<string> => {
    const ext = file.name.split('.').pop();
    const path = `products/${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from('product-images').upload(path, file, { upsert: true });
    if (error) throw error;
    const { data } = supabase.storage.from('product-images').getPublicUrl(path);
    return data.publicUrl;
  };

  const saveProduct = async () => {
    if (!editProduct?.name || !editProduct?.price) {
      toast.error('Name and price are required');
      return;
    }
    setSaving(true);
    try {
      let imageUrl = editProduct.image_url ?? null;
      if (imageFile) imageUrl = await uploadImage(imageFile);

      const slug = editProduct.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      const payload = { ...editProduct, image_url: imageUrl, slug, price: Number(editProduct.price), original_price: editProduct.original_price ? Number(editProduct.original_price) : null };
      delete (payload as any).category;

      if (editProduct.id) {
        const { error } = await supabase.from('products').update(payload).eq('id', editProduct.id);
        if (error) throw error;
        toast.success('Product updated!');
      } else {
        const { error } = await supabase.from('products').insert(payload);
        if (error) throw error;
        toast.success('Product created!');
      }
      fetchData();
      setShowModal(false);
    } catch (err: any) {
      toast.error(err.message ?? 'Failed to save product');
    } finally {
      setSaving(false);
    }
  };

  const toggleAvailable = async (product: Product) => {
    const { error } = await supabase.from('products').update({ is_available: !product.is_available }).eq('id', product.id);
    if (!error) {
      setProducts((prev) => prev.map((p) => p.id === product.id ? { ...p, is_available: !p.is_available } : p));
      toast.success(`${product.name} ${product.is_available ? 'hidden' : 'shown'}`);
    }
  };

  const deleteProduct = async (product: Product) => {
    if (!confirm(`Delete "${product.name}"? This cannot be undone.`)) return;
    const { error } = await supabase.from('products').delete().eq('id', product.id);
    if (!error) {
      setProducts((prev) => prev.filter((p) => p.id !== product.id));
      toast.success('Product deleted');
    }
  };

  const filtered = products.filter((p) => !search || p.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="min-h-screen bg-surface p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 text-white/40 text-sm font-body mb-2">
              <a href="/admin/dashboard" className="hover:text-white transition-colors">Dashboard</a>
              <span>/</span>
              <span className="text-white">Products</span>
            </div>
            <h1 className="font-display text-3xl font-bold text-white">Products</h1>
            <p className="text-white/40 font-body text-sm mt-1">{products.length} total products</p>
          </div>
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={openCreate} className="btn-brand gap-2 self-start">
            <Plus className="w-4 h-4" /> Add Product
          </motion.button>
        </div>

        {/* Search */}
        <div className="relative mb-6 max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products..." className="input-glass pl-11" />
        </div>

        {/* Table */}
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton h-20 rounded-xl" />)}
          </div>
        ) : (
          <div className="card-glass overflow-hidden p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/[0.06]">
                    {['Product', 'Category', 'Price', 'Rating', 'Status', 'Actions'].map((h) => (
                      <th key={h} className="text-left px-4 py-4 text-white/40 text-xs font-body font-semibold uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <AnimatePresence>
                    {filtered.map((product, i) => (
                      <motion.tr
                        key={product.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: i * 0.03 }}
                        className="border-b border-white/[0.04] hover:bg-white/[0.02] transition-colors"
                      >
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-surface-200 shrink-0">
                              {product.image_url && (
                                <Image src={product.image_url} alt={product.name} fill className="object-cover" sizes="48px" />
                              )}
                            </div>
                            <div>
                              <p className="text-white font-body font-medium text-sm">{product.name}</p>
                              <div className="flex gap-1 mt-0.5">
                                {product.is_featured && <span className="badge-brand text-[10px]">Featured</span>}
                                {product.is_new && <span className="badge bg-blue-500/15 text-blue-400 border-blue-500/20 text-[10px]">New</span>}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <span className="text-white/60 text-sm font-body">{(product.category as any)?.name ?? '—'}</span>
                        </td>
                        <td className="px-4 py-4">
                          <div>
                            <p className="text-brand-400 font-body font-semibold text-sm">{formatCurrency(product.price)}</p>
                            {product.original_price && (
                              <p className="text-white/25 text-xs line-through font-body">{formatCurrency(product.original_price)}</p>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <span className="flex items-center gap-1 text-sm font-body text-white/60">
                            <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                            {product.rating.toFixed(1)} ({product.review_count})
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <span className={cn('badge text-xs', product.is_available ? 'badge-success' : 'badge-danger')}>
                            {product.is_available ? 'Available' : 'Hidden'}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-1">
                            <button onClick={() => openEdit(product)} className="w-8 h-8 glass rounded-lg flex items-center justify-center hover:bg-white/[0.08] transition-all" title="Edit">
                              <Edit2 className="w-3.5 h-3.5 text-white/60 hover:text-white" />
                            </button>
                            <button onClick={() => toggleAvailable(product)} className="w-8 h-8 glass rounded-lg flex items-center justify-center hover:bg-white/[0.08] transition-all" title="Toggle">
                              {product.is_available ? <EyeOff className="w-3.5 h-3.5 text-white/60" /> : <Eye className="w-3.5 h-3.5 text-white/60" />}
                            </button>
                            <button onClick={() => deleteProduct(product)} className="w-8 h-8 glass rounded-lg flex items-center justify-center hover:bg-red-500/10 transition-all" title="Delete">
                              <Trash2 className="w-3.5 h-3.5 text-red-400/60 hover:text-red-400" />
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Modal */}
      <AnimatePresence>
        {showModal && editProduct && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowModal(false)} className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50" />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed inset-x-4 top-4 bottom-4 md:inset-x-auto md:left-1/2 md:-translate-x-1/2 md:w-[640px] md:my-8 z-50 bg-surface-100 border border-white/[0.08] rounded-2xl flex flex-col overflow-hidden"
            >
              {/* Modal header */}
              <div className="flex items-center justify-between p-6 border-b border-white/[0.06]">
                <h2 className="font-display text-xl font-bold text-white">{editProduct.id ? 'Edit Product' : 'Add Product'}</h2>
                <button onClick={() => setShowModal(false)} className="w-8 h-8 glass rounded-lg flex items-center justify-center hover:bg-white/[0.08]">
                  <X className="w-4 h-4 text-white/60" />
                </button>
              </div>

              {/* Modal body */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {/* Image upload */}
                <div>
                  <label className="label-glass">Product Image</label>
                  <label className="flex items-center gap-4 cursor-pointer glass rounded-xl p-4 hover:bg-white/[0.06] transition-all border-dashed border border-white/[0.12]">
                    {imagePreview ? (
                      <div className="relative w-20 h-20 rounded-xl overflow-hidden shrink-0">
                        <Image src={imagePreview} alt="" fill className="object-cover" />
                      </div>
                    ) : (
                      <div className="w-20 h-20 rounded-xl bg-surface-200 flex items-center justify-center shrink-0">
                        <Upload className="w-8 h-8 text-white/20" />
                      </div>
                    )}
                    <div>
                      <p className="text-white/60 text-sm font-body">Click to upload image</p>
                      <p className="text-white/30 text-xs font-body mt-1">PNG, JPG up to 5MB</p>
                    </div>
                    <input type="file" accept="image/*" onChange={handleImageChange} className="sr-only" />
                  </label>
                </div>

                {/* Name */}
                <div>
                  <label className="label-glass">Name *</label>
                  <input value={editProduct.name ?? ''} onChange={(e) => setEditProduct((p) => ({ ...p, name: e.target.value }))} className="input-glass" placeholder="Truffle Wagyu Burger" />
                </div>

                {/* Description */}
                <div>
                  <label className="label-glass">Short Description</label>
                  <input value={editProduct.short_description ?? ''} onChange={(e) => setEditProduct((p) => ({ ...p, short_description: e.target.value }))} className="input-glass" placeholder="A4 Wagyu beef, black truffle aioli..." />
                </div>

                <div>
                  <label className="label-glass">Full Description</label>
                  <textarea value={editProduct.description ?? ''} onChange={(e) => setEditProduct((p) => ({ ...p, description: e.target.value }))} rows={3} className="input-glass resize-none" />
                </div>

                {/* Price row */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label-glass">Price (₨) *</label>
                    <input type="number" value={editProduct.price ?? ''} onChange={(e) => setEditProduct((p) => ({ ...p, price: Number(e.target.value) }))} className="input-glass" placeholder="3200" />
                  </div>
                  <div>
                    <label className="label-glass">Original Price (₨)</label>
                    <input type="number" value={editProduct.original_price ?? ''} onChange={(e) => setEditProduct((p) => ({ ...p, original_price: Number(e.target.value) || null }))} className="input-glass" placeholder="3800" />
                  </div>
                </div>

                {/* Category + Prep time */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label-glass">Category</label>
                    <select value={editProduct.category_id ?? ''} onChange={(e) => setEditProduct((p) => ({ ...p, category_id: e.target.value }))} className="input-glass">
                      <option value="">Select category</option>
                      {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="label-glass">Prep Time (min)</label>
                    <input type="number" value={editProduct.prep_time_min ?? 30} onChange={(e) => setEditProduct((p) => ({ ...p, prep_time_min: Number(e.target.value) }))} className="input-glass" />
                  </div>
                </div>

                {/* Flags */}
                <div>
                  <label className="label-glass">Flags</label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {[
                      { key: 'is_featured', label: '⭐ Featured' },
                      { key: 'is_popular', label: '🔥 Popular' },
                      { key: 'is_new', label: '✨ New' },
                      { key: 'is_vegetarian', label: '🌿 Vegetarian' },
                      { key: 'is_spicy', label: '🌶 Spicy' },
                      { key: 'is_available', label: '✅ Available' },
                    ].map((flag) => (
                      <label key={flag.key} className={cn('flex items-center gap-2 px-3 py-2.5 rounded-xl border cursor-pointer text-sm font-body transition-all', (editProduct as any)[flag.key] ? 'bg-brand-500/10 border-brand-500/30 text-brand-300' : 'glass border-white/[0.06] text-white/40')}>
                        <input type="checkbox" checked={(editProduct as any)[flag.key] ?? false} onChange={(e) => setEditProduct((p) => ({ ...p, [flag.key]: e.target.checked }))} className="sr-only" />
                        {flag.label}
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              {/* Modal footer */}
              <div className="p-6 border-t border-white/[0.06] flex gap-3">
                <button onClick={() => setShowModal(false)} className="btn-glass flex-1">Cancel</button>
                <motion.button whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }} onClick={saveProduct} disabled={saving} className="btn-brand flex-1 justify-center">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : (editProduct.id ? 'Update Product' : 'Create Product')}
                </motion.button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
