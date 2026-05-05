import React, { useState, useRef } from 'react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../services/firebase';
import { sendNewIssueEmail } from '../services/emailService';
import { useNavigate } from 'react-router-dom';
import Map from './Map';
import { supabase } from '../services/supabase';

const CATEGORIES = [
  { value: 'road', label: '🛣️ Road Damage' },
  { value: 'water', label: '💧 Water Leak' },
  { value: 'garbage', label: '🗑️ Garbage' },
  { value: 'electricity', label: '💡 Streetlight' },
  { value: 'other', label: '📍 Other' },
];

export default function ReportIssue() {
  const [category, setCategory] = useState('road');
  const [description, setDescription] = useState('');
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [position, setPosition] = useState(null);
  const [locationName, setLocationName] = useState('Bangalore');
  const [locationSearch, setLocationSearch] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const fileInputRef = useRef();
  const navigate = useNavigate();

  if (!auth.currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-winter-light">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md">
          <h2 className="text-2xl font-bold text-winter-deep mb-4">Login Required</h2>
          <p className="text-winter-primary mb-6">Please login to report an issue.</p>
          <button
            onClick={() => navigate('/login')}
            className="w-full bg-winter-primary hover:bg-winter-deep text-white font-bold py-2 rounded-lg transition"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPhoto(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const getGeolocation = () => {
    if (navigator.geolocation) {
      setError('');
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setPosition({ latitude: position.coords.latitude, longitude: position.coords.longitude });
          setLocationName('Current Location');
          setSuccess('Location detected! You can adjust it on the map or search box.');
          setTimeout(() => setSuccess(''), 3000);
        },
        (geoError) => {
          setError(
            geoError.code === 1
              ? 'Location permission denied. Please allow location access or select a point on the map.'
              : 'Unable to get location. Please click on the map or use search.'
          );
          setTimeout(() => setError(''), 5000);
        },
        { timeout: 10000 }
      );
    } else {
      setError('Geolocation is not supported by your browser. Use the map or address search instead.');
    }
  };

  const searchLocation = async (queryText = locationSearch) => {
    const trimmedQuery = queryText.trim();
    if (!trimmedQuery) {
      setSearchResults([]);
      setError('Enter a location to search (e.g., college, school, area name).');
      setTimeout(() => setError(''), 5000);
      return;
    }

    setError('');
    setSearchResults([]);

    const directUrl = `https://nominatim.openstreetmap.org/search?format=json&limit=10&addressdetails=1&countrycodes=in&q=${encodeURIComponent(trimmedQuery)}`;
    
    try {
      let response = await fetch(directUrl, {
        headers: { 'Accept-Language': 'en' }
      });
      let results = await response.json();

      if (!results || results.length === 0) {
        const bboxUrl = `https://nominatim.openstreetmap.org/search?format=json&limit=10&addressdetails=1&bounded=1&viewbox=77.4,13.1,77.8,12.8&q=${encodeURIComponent(trimmedQuery)}`;
        response = await fetch(bboxUrl, {
          headers: { 'Accept-Language': 'en' }
        });
        results = await response.json();
      }

      if (!results || results.length === 0) {
        setError(`No locations found for "${trimmedQuery}". Try a different name or use the map.`);
        setTimeout(() => setError(''), 5000);
        return;
      }

      setSearchResults(results);
      setLocationSearch(trimmedQuery);
    } catch (err) {
      console.error('Location search failed:', err);
      setError('Unable to search location right now. Try again.');
      setTimeout(() => setError(''), 5000);
    }
  };

  const quickSearch = (type) => {
    const suggestions = {
      colleges: 'college',
      schools: 'school',
    };
    setLocationSearch(suggestions[type]);
    searchLocation(suggestions[type]);
  };

  const selectSearchResult = (result) => {
    const lat = parseFloat(result.lat);
    const lon = parseFloat(result.lon);
    setPosition({ latitude: lat, longitude: lon });
    setLocationName(result.display_name || 'Selected location');
    setSearchResults([]);
    setLocationSearch(result.display_name || '');
    setSuccess('Location selected from search.');
    setTimeout(() => setSuccess(''), 3000);
  };

  const uploadToSupabase = async (file) => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${auth.currentUser.uid}/${Date.now()}.${fileExt}`;
    
    const { data, error } = await supabase.storage
      .from('issues')
      .upload(fileName, file);
    
    if (error) {
      console.error('Supabase upload error:', error);
      throw new Error(error.message);
    }
    
    const { data: { publicUrl } } = supabase.storage
      .from('issues')
      .getPublicUrl(fileName);
    
    return publicUrl;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!description.trim()) {
      setError('Description is required');
      return;
    }

    if (!position) {
      setError('Location is required. Please click on the map, search, or use geolocation.');
      return;
    }

    setLoading(true);

    try {
      let photoURL = '';

      if (photo) {
        setUploadingPhoto(true);
        try {
          photoURL = await uploadToSupabase(photo);
          console.log('Photo uploaded to Supabase:', photoURL);
        } catch (uploadErr) {
          console.error('Photo upload failed:', uploadErr);
          setError('Photo upload failed, but you can submit without it.');
        } finally {
          setUploadingPhoto(false);
        }
      }

      if (!auth.currentUser) {
        throw new Error('You have been logged out. Please login again.');
      }

      const issueData = {
        userId: auth.currentUser.uid,
        userEmail: auth.currentUser.email,
        displayName: auth.currentUser.displayName || 'Anonymous',
        category,
        description,
        photoURL,
        location: {
          latitude: position.latitude,
          longitude: position.longitude,
        },
        location_name: locationName || 'Bangalore',
        upvotes: 0,
        status: 'reported',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      console.log('Submitting issue data:', issueData);

      const issueRef = await addDoc(collection(db, 'issues'), issueData);
      console.log('Issue created with ID:', issueRef.id);

      if (typeof sendNewIssueEmail === 'function') {
        try {
          await sendNewIssueEmail({
            id: issueRef.id,
            userId: auth.currentUser.uid,
            userEmail: auth.currentUser.email,
            displayName: auth.currentUser.displayName || 'Anonymous',
            category,
            description,
            photoURL,
            location: {
              latitude: position.latitude,
              longitude: position.longitude,
            },
            location_name: locationName || 'Bangalore',
            upvotes: 0,
            status: 'reported',
          });
          console.log('Email sent successfully');
        } catch (emailErr) {
          console.error('Email sending failed (issue still saved):', emailErr);
        }
      }

      setSuccess('Issue reported successfully!');
      setTimeout(() => {
        navigate(`/issue/${issueRef.id}`);
      }, 1200);
    } catch (err) {
      console.error('Submit error:', err);
      setError(err.message || 'Unable to submit issue. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-winter-light py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col gap-6 mb-8">
          <h1 className="text-4xl font-bold text-winter-deep">Report an Issue in Bengaluru</h1>
          <p className="text-winter-primary max-w-3xl">
            Pin the issue on the map, upload a photo, and help local authorities respond faster.
          </p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-[1.2fr_0.8fr] gap-8">
          <div className="bg-white rounded-3xl shadow-lg p-8 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => setCategory(cat.value)}
                  className={`rounded-3xl border px-4 py-3 text-left font-semibold transition ${
                    category === cat.value
                      ? 'bg-winter-primary text-white border-winter-primary'
                      : 'bg-white text-winter-deep border-winter-secondary hover:bg-winter-light'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="space-y-4">
              <label className="block text-sm font-medium text-winter-deep">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the issue in detail..."
                rows="5"
                className="w-full rounded-3xl border border-winter-secondary px-4 py-3 focus:ring-2 focus:ring-winter-primary focus:border-transparent text-winter-deep"
              />
            </div>

            <div className="space-y-4">
              <label className="block text-sm font-medium text-winter-deep">Photo (optional)</label>
              <div className="flex flex-col gap-3">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center justify-center rounded-full border border-dashed border-winter-secondary bg-white px-5 py-3 text-sm font-semibold text-winter-deep hover:border-winter-primary transition"
                >
                  {photoPreview ? '✓ Photo Selected' : '📸 Upload a photo'}
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  hidden
                />
                {photoPreview && (
                  <img src={photoPreview} alt="Preview" className="rounded-3xl w-full h-72 object-cover" />
                )}
              </div>
              {uploadingPhoto && <p className="text-xs text-winter-primary">Uploading photo...</p>}
            </div>

            <div className="space-y-4">
              <label className="block text-sm font-medium text-winter-deep">Location</label>
              <div className="space-y-3 relative">
                <div className="flex gap-3 flex-col sm:flex-row">
                  <input
                    value={locationSearch}
                    onChange={(e) => setLocationSearch(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && searchLocation()}
                    placeholder="Search any place in Bengaluru (e.g., Uttarahalli, Electronic City, college name)"
                    className="w-full rounded-3xl border border-winter-secondary px-4 py-3 text-winter-deep focus:ring-2 focus:ring-winter-primary focus:border-transparent"
                  />
                  <button
                    type="button"
                    onClick={() => searchLocation()}
                    className="inline-flex items-center justify-center rounded-full bg-winter-primary px-5 py-3 text-white font-semibold shadow-sm hover:bg-winter-deep transition"
                  >
                    🔍 Search
                  </button>
                </div>

                <div className="flex flex-wrap gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => quickSearch('colleges')}
                    className="rounded-full border border-winter-secondary bg-white px-4 py-2 text-sm text-winter-deep hover:bg-winter-light transition"
                  >
                    Find colleges
                  </button>
                  <button
                    type="button"
                    onClick={() => quickSearch('schools')}
                    className="rounded-full border border-winter-secondary bg-white px-4 py-2 text-sm text-winter-deep hover:bg-winter-light transition"
                  >
                    Find schools
                  </button>
                </div>

                {searchResults.length > 0 && (
                  <div className="absolute top-full left-0 right-0 z-10 mt-2 bg-white border border-winter-secondary rounded-3xl shadow-lg max-h-64 overflow-y-auto">
                    {searchResults.map((result) => (
                      <button
                        key={result.place_id}
                        type="button"
                        onClick={() => selectSearchResult(result)}
                        className="w-full text-left px-4 py-3 border-b border-winter-secondary hover:bg-winter-light transition"
                      >
                        <p className="text-sm font-medium text-winter-deep">{result.display_name}</p>
                        <p className="text-xs text-winter-primary">{result.type || 'location'}</p>
                      </button>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  onClick={getGeolocation}
                  className="inline-flex items-center justify-center rounded-full bg-winter-deep px-5 py-3 text-white font-semibold shadow-sm hover:bg-winter-primary transition"
                >
                  🌍 Use My Location
                </button>

                {position && (
                  <p className="text-sm text-winter-deep">
                    ✓ Selected location: {locationName}<br/>
                    <span className="text-xs text-winter-primary">({position.latitude.toFixed(4)}, {position.longitude.toFixed(4)})</span>
                  </p>
                )}
              </div>
            </div>

            {error && <div className="rounded-3xl bg-red-50 border border-winter-secondary px-4 py-3 text-sm text-red-700">{error}</div>}
            {success && <div className="rounded-3xl bg-green-50 border border-winter-secondary px-4 py-3 text-sm text-green-700">{success}</div>}

            <button
              type="button"
              onClick={handleSubmit}
              disabled={loading}
              className="w-full rounded-full bg-winter-primary px-6 py-4 text-white text-lg font-semibold shadow-lg hover:bg-winter-deep disabled:opacity-60 transition"
            >
              {loading ? (uploadingPhoto ? 'Uploading photo...' : 'Submitting...') : 'Submit Report'}
            </button>
          </div>

          <div className="bg-white rounded-3xl shadow-lg overflow-hidden">
            <div className="p-6 border-b border-winter-secondary">
              <h2 className="text-xl font-semibold text-winter-deep">Click on the map</h2>
              <p className="mt-2 text-sm text-winter-primary">
                Zoom and drag the map to any location in Bengaluru. Click to place the issue marker.
              </p>
            </div>
            <div className="h-[600px]">
              <Map
                issues={[]}
                onLocationSelect={setPosition}
                markerPosition={position}
                isSelecting
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}