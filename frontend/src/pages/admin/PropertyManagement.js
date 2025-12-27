import React, { useState, useEffect } from 'react';
import { propertyAPI } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';

const PropertyManagement = () => {
  const { user } = useAuth();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingProperty, setEditingProperty] = useState(null);
  const [formData, setFormData] = useState({
    title: '', description: '', property_type: 'sale', category: 'residential',
    price: '', city: '', district: '', address: '', area_sqm: '', rooms: '',
  });

  useEffect(() => {
    loadProperties();
  }, []);

  const loadProperties = async () => {
    try {
      const params = user?.role === 'franchise_admin' ? { franchise_id: user.franchise_id } : {};
      const response = await propertyAPI.getAll({ ...params, limit: 100 });
      setProperties(response.data.properties || []);
    } catch (error) {
      console.error('Failed to load properties:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingProperty) {
        await propertyAPI.update(editingProperty.id, formData);
      } else {
        await propertyAPI.create(formData);
      }
      setShowForm(false);
      setEditingProperty(null);
      setFormData({ title: '', description: '', property_type: 'sale', category: 'residential', price: '', city: '', district: '', address: '', area_sqm: '', rooms: '' });
      loadProperties();
    } catch (error) {
      console.error('Failed to save property:', error);
      alert('Kaydetme başarısız');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('İlanı silmek istediğinize emin misiniz?')) return;
    try {
      await propertyAPI.delete(id);
      loadProperties();
    } catch (error) {
      console.error('Failed to delete property:', error);
      alert('Silme başarısız');
    }
  };

  const handleEdit = (property) => {
    setEditingProperty(property);
    setFormData({
      title: property.title,
      description: property.description,
      property_type: property.property_type,
      category: property.category,
      price: property.price,
      city: property.city,
      district: property.district,
      address: property.address,
      area_sqm: property.area_sqm || '',
      rooms: property.rooms || '',
    });
    setShowForm(true);
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center">Yükleniyor...</div>;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800">İlan Yönetimi</h1>
          <button onClick={() => { setShowForm(true); setEditingProperty(null); setFormData({ title: '', description: '', property_type: 'sale', category: 'residential', price: '', city: '', district: '', address: '', area_sqm: '', rooms: '' }); }} className="bg-red-600 text-white px-6 py-3 rounded hover:bg-red-700 transition">Yeni İlan Ekle</button>
        </div>

        {showForm && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-8">
            <h2 className="text-2xl font-bold mb-4">{editingProperty ? 'İlan Düzenle' : 'Yeni İlan'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <input type="text" placeholder="Başlık" className="px-4 py-2 border rounded" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} required />
                <input type="number" placeholder="Fiyat" className="px-4 py-2 border rounded" value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })} required />
                <select className="px-4 py-2 border rounded" value={formData.property_type} onChange={(e) => setFormData({ ...formData, property_type: e.target.value })}><option value="sale">Satılık</option><option value="rent">Kiralık</option></select>
                <select className="px-4 py-2 border rounded" value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })}><option value="residential">Konut</option><option value="commercial">Ticari</option><option value="land">Arsa</option><option value="tourism">Turizm</option></select>
                <input type="text" placeholder="Şehir" className="px-4 py-2 border rounded" value={formData.city} onChange={(e) => setFormData({ ...formData, city: e.target.value })} required />
                <input type="text" placeholder="İlçe" className="px-4 py-2 border rounded" value={formData.district} onChange={(e) => setFormData({ ...formData, district: e.target.value })} required />
                <input type="text" placeholder="Adres" className="px-4 py-2 border rounded" value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })} required />
                <input type="number" placeholder="Alan (m²)" className="px-4 py-2 border rounded" value={formData.area_sqm} onChange={(e) => setFormData({ ...formData, area_sqm: e.target.value })} />
                <input type="text" placeholder="Oda (2+1)" className="px-4 py-2 border rounded" value={formData.rooms} onChange={(e) => setFormData({ ...formData, rooms: e.target.value })} />
              </div>
              <textarea placeholder="Açıklama" className="w-full px-4 py-2 border rounded mb-4" rows="4" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} required></textarea>
              <div className="flex gap-4">
                <button type="submit" className="bg-red-600 text-white px-6 py-2 rounded hover:bg-red-700">Kaydet</button>
                <button type="button" onClick={() => { setShowForm(false); setEditingProperty(null); }} className="bg-gray-300 text-gray-700 px-6 py-2 rounded hover:bg-gray-400">Iptal</button>
              </div>
            </form>
          </div>
        )}

        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          {properties.length === 0 ? (
            <div className="p-8 text-center text-gray-600">Henüz ilan yok</div>
          ) : (
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left p-4">Başlık</th>
                  <th className="text-left p-4">Konum</th>
                  <th className="text-left p-4">Fiyat</th>
                  <th className="text-left p-4">Durum</th>
                  <th className="text-left p-4">Işlemler</th>
                </tr>
              </thead>
              <tbody>
                {properties.map((property) => (
                  <tr key={property.id} className="border-b">
                    <td className="p-4">{property.title}</td>
                    <td className="p-4">{property.city}, {property.district}</td>
                    <td className="p-4">{property.price.toLocaleString('tr-TR')} TRY</td>
                    <td className="p-4"><span className={`px-2 py-1 rounded text-xs ${property.active ? 'bg-green-100 text-green-700' : 'bg-gray-100'}`}>{property.active ? 'Aktif' : 'Pasif'}</span></td>
                    <td className="p-4">
                      <button onClick={() => handleEdit(property)} className="text-blue-600 hover:text-blue-800 mr-3">Düzenle</button>
                      <button onClick={() => handleDelete(property.id)} className="text-red-600 hover:text-red-800">Sil</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default PropertyManagement;
