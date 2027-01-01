import React, { useState } from 'react';
import { PlusIcon, SearchIcon, CloseIcon, EditIcon, DeleteIcon } from './Icons';
import { MapContainer, TileLayer, Marker, Circle, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix Leaflet icon issue
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

export interface FieldSchema {
  name: string;
  label: string;
  type: 'text' | 'select' | 'date' | 'number' | 'time' | 'location';
  options?: string[];
  readOnly?: boolean;
}

interface GenericViewProps {
  title: string;
  data: any[];
  schema: FieldSchema[];
  onSave: (item: any) => void;
  onDelete: (id: string) => void;
}

const LocationPicker = ({
  lat,
  lng,
  label,
  radius,
  onLocationSelect
}: {
  lat: number,
  lng: number,
  label?: string,
  radius?: number,
  onLocationSelect: (lat: number, lng: number) => void
}) => {
  const [manualLat, setManualLat] = useState(lat?.toString() || '');
  const [manualLng, setManualLng] = useState(lng?.toString() || '');
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);

  const MapEvents = () => {
    useMapEvents({
      click(e) {
        handleUpdate(e.latlng.lat, e.latlng.lng);
      },
    });
    return null;
  };

  const handleUpdate = (newLat: number, newLng: number) => {
    setManualLat(newLat.toFixed(6));
    setManualLng(newLng.toFixed(6));
    onLocationSelect(newLat, newLng);
  };

  const handleManualInput = () => {
    const l = parseFloat(manualLat);
    const g = parseFloat(manualLng);
    if (!isNaN(l) && !isNaN(g)) {
      onLocationSelect(l, g);
    }
  };

  const handleGetCurrentLocation = () => {
    setIsLoadingLocation(true);
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser');
      setIsLoadingLocation(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        handleUpdate(position.coords.latitude, position.coords.longitude);
        setIsLoadingLocation(false);
      },
      (error) => {
        console.error('Error getting location:', error);
        if (error.code === 1) {
          alert(
            '⚠️ Location Access Denied\n\n' +
            'Please enable location permissions in your browser:\n' +
            '1. Click the Lock icon 🔒 (or "Not Secure") in the address bar.\n' +
            '2. Click "Site Settings" or find "Location".\n' +
            '3. Change permission to "Allow".\n' +
            '4. Refresh the page.'
          );
        } else {
          alert('Error getting location: ' + error.message);
        }
        setIsLoadingLocation(false);
      },
      { enableHighAccuracy: true }
    );
  };

  return (
    <div className="space-y-3">
      <div className="flex gap-2 items-end">
        <div className="flex-1">
          <label className="text-xs text-gray-500">Latitude</label>
          <input
            type="number"
            step="any"
            value={manualLat}
            onChange={(e) => setManualLat(e.target.value)}
            onBlur={handleManualInput}
            className="w-full p-2 border rounded text-sm"
            placeholder="20.5937"
          />
        </div>
        <div className="flex-1">
          <label className="text-xs text-gray-500">Longitude</label>
          <input
            type="number"
            step="any"
            value={manualLng}
            onChange={(e) => setManualLng(e.target.value)}
            onBlur={handleManualInput}
            className="w-full p-2 border rounded text-sm"
            placeholder="78.9629"
          />
        </div>
        <button
          type="button"
          onClick={handleGetCurrentLocation}
          disabled={isLoadingLocation}
          className="p-2 bg-blue-50 text-blue-600 rounded border border-blue-200 hover:bg-blue-100 transition-colors"
          title="Use Current Location"
        >
          {isLoadingLocation ? (
            <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="3 11 22 2 13 21 11 13 3 11"></polygon>
            </svg>
          )}
        </button>
      </div>

      <MapContainer center={[lat || 20.5937, lng || 78.9629]} zoom={13} style={{ height: '250px', width: '100%', borderRadius: '0.5rem' }}>
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        {lat && lng && (
          <>
            <Marker position={[lat, lng]} />
            <Circle center={[lat, lng]} radius={radius || 500} pathOptions={{ color: 'blue', fillColor: 'blue', fillOpacity: 0.2 }} />
          </>
        )}
        <MapEvents />
      </MapContainer>
      <p className="text-xs text-gray-500 text-center">Click on map OR enter coordinates manually</p>
    </div>
  );
};

const GenericView: React.FC<GenericViewProps> = ({ title, data, schema, onSave, onDelete }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentItem, setCurrentItem] = useState<any>({});

  const filteredData = data.filter(item =>
    Object.values(item).some(val =>
      String(val).toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  const handleEdit = (item: any) => {
    setCurrentItem(item);
    setIsModalOpen(true);
  };

  const handleAddNew = () => {
    setCurrentItem({});
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const newItem: any = { ...currentItem };

    schema.forEach(field => {
      if (field.type === 'location') {
        // Location coordinates are saved directly to lat/lng on newItem
        delete newItem[field.name];
      } else {
        const value = formData.get(field.name);
        if (field.type === 'number') {
          newItem[field.name] = Number(value);
        } else {
          newItem[field.name] = value;
        }
      }
    });

    // Generate ID if new
    if (!newItem.id) {
      newItem.id = `temp_${Math.random().toString(36).substr(2, 9)}`;
    }

    onSave(newItem);
    setIsModalOpen(false);
  };

  return (
    <div className="p-6 h-full flex flex-col bg-gray-50">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">{title}</h1>
          <p className="text-gray-500 text-sm">Manage your {title.toLowerCase()} records</p>
        </div>
        <button
          onClick={handleAddNew}
          className="bg-brand-primary text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-brand-dark transition-colors shadow-md"
        >
          <PlusIcon /> Add New
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 flex-1 flex flex-col overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex gap-4">
          <div className="relative flex-1 max-w-md">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search..."
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="overflow-auto flex-1">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50 sticky top-0 z-10">
              <tr>
                {schema.map(field => (
                  <th key={field.name} className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider border-b border-gray-200">
                    {field.label}
                  </th>
                ))}
                <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider border-b border-gray-200 text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredData.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50 transition-colors group">
                  {schema.map(field => (
                    <td key={field.name} className="p-4 text-sm text-gray-700">
                      {field.type === 'location'
                        ? `${Number(item.lat !== undefined ? item.lat : (item[field.name]?.lat || 0)).toFixed(4)}, ${Number(item.lng !== undefined ? item.lng : (item[field.name]?.lng || 0)).toFixed(4)}`
                        : item[field.name]}
                    </td>
                  ))}
                  <td className="p-4 text-right">
                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => handleEdit(item)} className="p-1 text-blue-600 hover:bg-blue-50 rounded">
                        <EditIcon />
                      </button>
                      <button onClick={() => onDelete(item.id)} className="p-1 text-red-600 hover:bg-red-50 rounded">
                        <DeleteIcon />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredData.length === 0 && (
                <tr>
                  <td colSpan={schema.length + 1} className="p-8 text-center text-gray-500">
                    No records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <h2 className="text-xl font-bold text-gray-800">
                {currentItem.id ? 'Edit Record' : 'New Record'}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                <CloseIcon />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 overflow-y-auto flex-1">
              <div className="space-y-4">
                {schema.map(field => (
                  <div key={field.name}>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {field.label}
                    </label>
                    {field.type === 'select' ? (
                      <div className="relative">
                        <select
                          name={field.name}
                          defaultValue={currentItem[field.name] || ''}
                          disabled={field.readOnly}
                          className={`w-full rounded-lg border-gray-300 border p-3 text-sm focus:ring-2 focus:ring-brand-primary focus:border-brand-primary outline-none appearance-none bg-white ${field.readOnly ? 'bg-gray-100 cursor-not-allowed' : ''}`}
                          required
                        >
                          <option value="">Select Option...</option>
                          {field.options?.map(opt => (
                            <option key={opt} value={opt}>{opt}</option>
                          ))}
                        </select>
                        {!field.readOnly && (
                          <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="6 9 12 15 18 9"></polyline></svg>
                          </div>
                        )}
                      </div>
                    ) : field.type === 'location' ? (
                      <LocationPicker
                        lat={currentItem.lat !== undefined ? currentItem.lat : currentItem[field.name]?.lat}
                        lng={currentItem.lng !== undefined ? currentItem.lng : currentItem[field.name]?.lng}
                        label={currentItem.name || currentItem[field.name]?.label}
                        radius={Number(currentItem.geofence_radius || currentItem.radius) || 500}
                        onLocationSelect={(lat, lng) => {
                          setCurrentItem((prev: any) => ({
                            ...prev,
                            lat: lat,
                            lng: lng,
                            [field.name]: { lat, lng, label: prev.name || prev[field.name]?.label || 'Selected Location' }
                          }));
                        }}
                      />
                    ) : (
                      <input
                        type={field.type}
                        name={field.name}
                        defaultValue={currentItem[field.name] || ''}
                        onChange={(e) => {
                          setCurrentItem((prev: any) => ({ ...prev, [field.name]: e.target.value }));
                        }}
                        readOnly={field.readOnly}
                        className={`w-full rounded-lg border-gray-300 border p-3 text-sm focus:ring-2 focus:ring-brand-primary focus:border-brand-primary outline-none transition-shadow ${field.readOnly ? 'bg-gray-100 cursor-not-allowed text-gray-500' : ''}`}
                        required={!field.readOnly}
                      />
                    )}
                  </div>
                ))}
              </div>

              <div className="pt-6 flex gap-3 mt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg text-sm font-bold hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-3 bg-brand-primary text-white rounded-lg text-sm font-bold hover:bg-brand-dark shadow-lg shadow-brand-primary/20 transition-all"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default GenericView;
