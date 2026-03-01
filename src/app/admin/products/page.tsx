'use client';

import React, { useState, useEffect, useRef } from 'react';
import { db } from '@/lib/firebase';
import { ref, onValue, push, set, update, remove, get } from 'firebase/database';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Package, 
  Search, 
  Plus, 
  Trash2, 
  Edit3, 
  AlertTriangle, 
  Calendar,
  Box,
  IndianRupee,
  Barcode,
  History,
  TrendingDown,
  Timer,
  Info,
  ChevronRight,
  Database,
  Sparkles,
  Loader2,
  XCircle,
  CheckCircle2,
  Settings2
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn, sanitizeInput } from '@/lib/utils';

interface Product {
  id: string;
  name: string;
  genericName?: string;
  brandName?: string;
  strength?: string;
  manufacturer?: string;
  dosageForm?: string;
  composition?: string;
  description?: string;
  price: number;
  stock: number;
  expiryDate: string;
  batchNo: string;
  arrivalDate: string;
  demandCount?: number;
}

export default function AdminStockPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    genericName: '',
    brandName: '',
    strength: '',
    manufacturer: '',
    dosageForm: '',
    composition: '',
    description: '',
    price: '',
    stock: '',
    expiryDate: '',
    batchNo: '',
    arrivalDate: new Date().toISOString().split('T')[0],
  });

  const [useApiData, setUseApiData] = useState(true);
  const [apiSearching, setApiSearching] = useState(false);
  const [apiSuggestions, setApiSuggestions] = useState<any[]>([]);
  const searchTimeout = useRef<any>(null);

  useEffect(() => {
    const productsRef = ref(db, 'products');
    const unsubscribe = onValue(productsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const list = Object.entries(data).map(([id, values]: [string, any]) => ({
          id,
          ...values,
        }));
        setProducts(list);
      } else {
        setProducts([]);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleOpenAdd = () => {
    setEditingProduct(null);
    setFormData({
      name: '',
      genericName: '',
      brandName: '',
      strength: '',
      manufacturer: '',
      dosageForm: '',
      composition: '',
      description: '',
      price: '',
      stock: '',
      expiryDate: '',
      batchNo: '',
      arrivalDate: new Date().toISOString().split('T')[0],
    });
    setUseApiData(true);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      genericName: product.genericName || '',
      brandName: product.brandName || '',
      strength: product.strength || '',
      manufacturer: product.manufacturer || '',
      dosageForm: product.dosageForm || '',
      composition: product.composition || '',
      description: product.description || '',
      price: product.price.toString(),
      stock: product.stock.toString(),
      expiryDate: product.expiryDate,
      batchNo: product.batchNo,
      arrivalDate: product.arrivalDate,
    });
    setUseApiData(false); // Default to manual override for editing
    setIsModalOpen(true);
  };

  const handleApiSearch = async (query: string) => {
    setFormData(prev => ({ ...prev, name: query }));
    if (!useApiData || query.length < 3) {
      setApiSuggestions([]);
      return;
    }

    if (searchTimeout.current) clearTimeout(searchTimeout.current);

    searchTimeout.current = setTimeout(async () => {
      setApiSearching(true);
      try {
        // Try OpenFDA API
        const response = await fetch(`https://api.fda.gov/drug/label.json?search=openfda.brand_name:"${query}"+OR+openfda.generic_name:"${query}"&limit=5`);
        const data = await response.json();
        
        if (data.results) {
          const suggestions = data.results.map((res: any) => ({
            name: res.openfda?.brand_name?.[0] || res.openfda?.generic_name?.[0] || 'Unknown',
            genericName: res.openfda?.generic_name?.[0] || '',
            brandName: res.openfda?.brand_name?.[0] || '',
            manufacturer: res.openfda?.manufacturer_name?.[0] || '',
            strength: res.dosage_and_administration?.[0]?.substring(0, 100) || '',
            dosageForm: res.openfda?.route?.[0] || '',
            description: res.description?.[0]?.substring(0, 200) || '',
            composition: res.active_ingredient?.[0] || ''
          }));
          setApiSuggestions(suggestions);
        } else {
          setApiSuggestions([]);
        }
      } catch (error) {
        console.error("API search failed:", error);
        setApiSuggestions([]);
      } finally {
        setApiSearching(false);
      }
    }, 500);
  };

  const selectSuggestion = (s: any) => {
    setFormData(prev => ({
      ...prev,
      name: s.name,
      genericName: s.genericName,
      brandName: s.brandName,
      manufacturer: s.manufacturer,
      strength: s.strength,
      dosageForm: s.dosageForm,
      composition: s.composition,
      description: s.description
    }));
    setApiSuggestions([]);
    
    // Cache for future speed (Firebase medicinesCache)
    const cacheRef = ref(db, `medicinesCache/${s.name.replace(/[.#$/[\]]/g, "_")}`);
    set(cacheRef, s);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      ...formData,
      name: sanitizeInput(formData.name),
      genericName: sanitizeInput(formData.genericName),
      brandName: sanitizeInput(formData.brandName),
      strength: sanitizeInput(formData.strength),
      manufacturer: sanitizeInput(formData.manufacturer),
      dosageForm: sanitizeInput(formData.dosageForm),
      composition: sanitizeInput(formData.composition),
      description: sanitizeInput(formData.description),
      batchNo: sanitizeInput(formData.batchNo),
      price: parseFloat(formData.price),
      stock: parseInt(formData.stock),
      updatedAt: Date.now(),
    };

    try {
      if (editingProduct) {
        await update(ref(db, `products/${editingProduct.id}`), data);
        toast.success('Product updated');
      } else {
        const newProductRef = push(ref(db, 'products'));
        await set(newProductRef, { ...data, createdAt: Date.now() });
        toast.success('Product added to inventory');
      }
      setIsModalOpen(false);
    } catch (error: any) {
      toast.error(error.message || 'Action failed');
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this product?')) {
      try {
        await remove(ref(db, `products/${id}`));
        toast.success('Product deleted');
      } catch (error: any) {
        toast.error(error.message || 'Delete failed');
      }
    }
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.batchNo.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black text-white flex items-center gap-3 italic tracking-tight">
            <Package className="size-10 text-blue-500" />
            Stock Control Hub
          </h1>
          <p className="text-slate-400 mt-1 font-bold tracking-widest uppercase text-[10px] italic">Global Inventory Management Protocol</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-500" />
            <Input
              placeholder="Search by name, batch, category..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-slate-900/50 border-slate-800 w-full md:w-80 rounded-xl font-bold italic"
            />
          </div>
          <Button onClick={handleOpenAdd} className="bg-blue-600 hover:bg-blue-500 shadow-xl shadow-blue-600/20 py-6 px-8 rounded-xl font-black italic">
            <Plus className="size-5 mr-2" />
            Add New Batch
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
        <AnimatePresence mode="popLayout">
          {filteredProducts.map((product) => (
            <motion.div
              key={product.id}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
            >
              <GlassCard className="p-6 border-slate-800/50 hover:border-blue-500/30 transition-all flex flex-col h-full relative group overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/5 rounded-full -mr-16 -mt-16 transition-transform group-hover:scale-150 duration-700" />
                
                <div className="flex items-start justify-between mb-6 relative">
                  <div className="size-14 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center text-blue-500 shadow-inner group-hover:border-blue-500/50 transition-colors">
                    <Box className="size-7" />
                  </div>
                  <div className="flex flex-col items-end gap-1.5">
                    {product.stock < 10 && (
                      <Badge variant="destructive" className="animate-pulse bg-red-600/20 text-red-500 border-red-500/30 font-black italic uppercase text-[9px] tracking-widest">
                        Critical Low
                      </Badge>
                    )}
                    {isExpiringSoon(product.expiryDate) && (
                      <Badge className="bg-orange-500/20 text-orange-400 border-orange-500/30 font-black italic uppercase text-[9px] tracking-widest">
                        Expiring Soon
                      </Badge>
                    )}
                  </div>
                </div>

                <div className="space-y-4 flex-grow relative">
                  <div>
                    <h3 className="text-2xl font-black text-white group-hover:text-blue-400 transition-colors tracking-tight italic">
                      {product.name}
                    </h3>
                    <div className="flex items-center gap-3 mt-1.5">
                       <Badge variant="outline" className="border-slate-800 text-[10px] font-bold text-slate-500">{product.dosageForm || 'Medicine'}</Badge>
                       <span className="flex items-center gap-1.5 text-slate-600 text-[10px] font-black uppercase tracking-widest">
                         <Barcode className="size-3" /> {product.batchNo}
                       </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 py-6 border-y border-slate-800/50">
                    <div className="space-y-1">
                      <span className="text-[10px] text-slate-600 uppercase font-black tracking-[0.2em]">Price / Unit</span>
                      <div className="text-xl font-black text-blue-400 flex items-center">
                        <IndianRupee className="size-4 mr-0.5" />
                        {product.price.toLocaleString()}
                      </div>
                    </div>
                    <div className="space-y-1 text-right">
                      <span className="text-[10px] text-slate-600 uppercase font-black tracking-[0.2em]">Inventory</span>
                      <div className={cn(
                        "text-xl font-black",
                        product.stock < 10 ? 'text-red-500' : 'text-slate-200'
                      )}>
                        {product.stock} <span className="text-[10px] opacity-50">Units</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-slate-500 flex items-center gap-2 uppercase tracking-widest"><Timer className="size-3.5 text-blue-500/50" /> Lifecycle End</span>
                      <span className={cn(
                        "italic",
                        isExpiringSoon(product.expiryDate) ? 'text-orange-500' : 'text-slate-400'
                      )}>
                        {new Date(product.expiryDate).toLocaleDateString()}
                      </span>
                    </div>
                    {product.manufacturer && (
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span className="text-slate-500 uppercase tracking-widest flex items-center gap-2"><Database className="size-3.5 text-blue-500/50" /> Origin</span>
                        <span className="text-slate-300 italic truncate max-w-[150px]">{product.manufacturer}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3 mt-8 pt-6 border-t border-slate-800/50 relative">
                  <Button 
                    variant="ghost" 
                    size="sm"
                    className="flex-1 bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl font-black italic tracking-widest"
                    onClick={() => handleOpenEdit(product)}
                  >
                    <Edit3 className="size-4 mr-2" />
                    RECALIBRATE
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    className="text-red-500/50 hover:text-red-500 hover:bg-red-500/10 px-4 rounded-xl"
                    onClick={() => handleDelete(product.id)}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/95 backdrop-blur-xl overflow-y-auto no-scrollbar py-10">
          <motion.div 
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-[2.5rem] overflow-hidden shadow-2xl relative"
          >
            <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-blue-600/20 to-transparent pointer-events-none" />
            
            <div className="p-8 border-b border-slate-800 flex items-center justify-between relative bg-slate-900/50">
              <div className="flex items-center gap-4">
                 <div className="size-14 rounded-2xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-600/30">
                    {editingProduct ? <Settings2 className="text-white" /> : <Plus className="text-white" size={28} />}
                 </div>
                 <div>
                    <h2 className="text-2xl font-black text-white italic uppercase tracking-tighter">
                      {editingProduct ? 'Recalibrate Batch' : 'Register New Supply'}
                    </h2>
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mt-0.5 italic">Protocol Unit: med-inv-0x</p>
                 </div>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-500 hover:text-white p-3 bg-slate-800/50 rounded-2xl transition-all">
                <XCircle className="size-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-10 space-y-10 max-h-[70vh] overflow-y-auto custom-scrollbar relative">
              {/* API Search Header */}
              {!editingProduct && (
                 <div className="space-y-4">
                    <div className="flex items-center justify-between">
                       <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2 italic">
                         <Sparkles className="size-3.5 text-blue-500" /> Global Medicine Index Search
                       </Label>
                       <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold text-slate-500 italic">API Automation</span>
                          <Switch checked={useApiData} onCheckedChange={setUseApiData} />
                       </div>
                    </div>
                    
                    <div className="relative group">
                       <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-5 text-slate-600 group-focus-within:text-blue-500 transition-colors" />
                       <Input
                         placeholder="Type Medicine Name (e.g. Paracetamol, Amoxicillin)..."
                         value={formData.name}
                         onChange={(e) => handleApiSearch(e.target.value)}
                         className="pl-12 bg-slate-950 border-slate-800 py-8 rounded-2xl font-black italic text-lg focus:border-blue-500 transition-all shadow-inner"
                       />
                       {apiSearching && <Loader2 className="absolute right-4 top-1/2 -translate-y-1/2 size-5 text-blue-500 animate-spin" />}
                       
                       <AnimatePresence>
                          {apiSuggestions.length > 0 && (
                            <motion.div 
                              initial={{ opacity: 0, y: -10 }}
                              animate={{ opacity: 1, y: 0 }}
                              className="absolute z-10 top-full left-0 right-0 mt-2 bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl p-2 space-y-1"
                            >
                               {apiSuggestions.map((s, i) => (
                                 <button
                                   key={i}
                                   type="button"
                                   onClick={() => selectSuggestion(s)}
                                   className="w-full flex items-center justify-between p-4 hover:bg-blue-600/10 rounded-2xl text-left transition-all group"
                                 >
                                    <div>
                                       <p className="text-sm font-black text-white italic">{s.name}</p>
                                       <p className="text-[10px] font-bold text-slate-500">{s.manufacturer} | {s.dosageForm}</p>
                                    </div>
                                    <ChevronRight className="size-4 text-slate-700 group-hover:text-blue-500 transition-colors" />
                                 </button>
                               ))}
                            </motion.div>
                          )}
                       </AnimatePresence>
                    </div>
                 </div>
              )}

              {/* Manual Fields */}
              <div className="space-y-8">
                 <h3 className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em] border-b border-slate-800 pb-4 italic">Supply Chain Parameters</h3>
                 
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                       <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Supply Unit Price (INR)</Label>
                       <div className="relative">
                          <IndianRupee className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-slate-600" />
                          <Input
                            type="number"
                            step="0.01"
                            value={formData.price}
                            onChange={(e) => setFormData({...formData, price: e.target.value})}
                            required
                            className="bg-slate-950 border-slate-800 py-6 pl-10 rounded-xl font-bold italic"
                          />
                       </div>
                    </div>
                    <div className="space-y-2">
                       <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Initial Batch Volume</Label>
                       <div className="relative">
                          <Package className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-slate-600" />
                          <Input
                            type="number"
                            value={formData.stock}
                            onChange={(e) => setFormData({...formData, stock: e.target.value})}
                            required
                            className="bg-slate-950 border-slate-800 py-6 pl-10 rounded-xl font-bold italic"
                          />
                       </div>
                    </div>
                    <div className="space-y-2">
                       <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Assigned Batch ID</Label>
                       <Input
                         value={formData.batchNo}
                         onChange={(e) => setFormData({...formData, batchNo: e.target.value})}
                         required
                         placeholder="B-00X-INV"
                         className="bg-slate-950 border-slate-800 py-6 rounded-xl font-mono text-sm tracking-widest uppercase italic"
                       />
                    </div>
                    <div className="space-y-2">
                       <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Expiry Date Horizon</Label>
                       <Input
                         type="date"
                         value={formData.expiryDate}
                         onChange={(e) => setFormData({...formData, expiryDate: e.target.value})}
                         required
                         className="bg-slate-950 border-slate-800 py-6 rounded-xl font-bold"
                       />
                    </div>
                 </div>

                 {/* Advanced Metadata (Collapsible or just visible) */}
                 <div className="p-8 rounded-[2rem] bg-slate-950/50 border border-slate-800 space-y-6">
                    <div className="flex items-center gap-2 mb-2">
                       <Info size={14} className="text-blue-500" />
                       <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest italic">Product Meta Manifest</span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                       <div className="space-y-2">
                          <Label className="text-[9px] font-black text-slate-500 uppercase tracking-tighter">Generic Composition</Label>
                          <Input value={formData.genericName} onChange={(e) => setFormData({...formData, genericName: e.target.value})} className="bg-slate-900 border-slate-800 text-xs" />
                       </div>
                       <div className="space-y-2">
                          <Label className="text-[9px] font-black text-slate-500 uppercase tracking-tighter">Manufacturer</Label>
                          <Input value={formData.manufacturer} onChange={(e) => setFormData({...formData, manufacturer: e.target.value})} className="bg-slate-900 border-slate-800 text-xs" />
                       </div>
                       <div className="md:col-span-2 space-y-2">
                          <Label className="text-[9px] font-black text-slate-500 uppercase tracking-tighter">Medical Description</Label>
                          <textarea 
                            value={formData.description} 
                            onChange={(e) => setFormData({...formData, description: e.target.value})}
                            className="w-full bg-slate-900 border border-slate-800 rounded-xl p-4 text-xs text-slate-400 min-h-[80px] focus:outline-none focus:border-blue-500 transition-all italic"
                          />
                       </div>
                    </div>
                 </div>
              </div>
            </form>

            <div className="p-8 bg-slate-900/50 border-t border-slate-800 flex justify-end gap-3">
              <Button variant="ghost" onClick={() => setIsModalOpen(false)} className="rounded-2xl px-6 text-slate-500 hover:text-white font-bold italic">ABORT</Button>
              <Button onClick={handleSubmit} className="bg-blue-600 hover:bg-blue-500 px-10 rounded-2xl font-black italic shadow-xl shadow-blue-600/20 text-white">
                {editingProduct ? 'COMMIT CHANGES' : 'EXECUTE ADDITION'}
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}

function isExpiringSoon(dateStr: string) {
  if (!dateStr) return false;
  const expiryDate = new Date(dateStr);
  const now = new Date();
  const diffTime = expiryDate.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays <= 7 && diffDays > 0;
}

function Switch({ checked, onCheckedChange }: any) {
  return (
    <button
      type="button"
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        "relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none",
        checked ? "bg-blue-600" : "bg-slate-800"
      )}
    >
      <span
        className={cn(
          "inline-block h-4 w-4 transform rounded-full bg-white transition-transform",
          checked ? "translate-x-6" : "translate-x-1"
        )}
      />
    </button>
  );
}
