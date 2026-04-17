import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axiosInstance from '../utils/axiosConfig'
import '../styles/dashboard.css'

const FoodPartnerDashboard = () => {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('overview')
  const [partner, setPartner] = useState(null)
  const [reels, setReels] = useState([])
  const [stats, setStats] = useState({ reelCount: 0, totalLikes: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Fetch data on mount
  useEffect(() => {
    const initializeDashboard = async () => {
      try {
        // Check auth
        const partnerData = localStorage.getItem('partner')
        console.log('Partner data from storage:', partnerData)
        
        if (!partnerData) {
          console.warn('No partner data found, redirecting to login')
          navigate('/food-partner/login')
          return
        }
        
        await fetchPartnerData()
      } catch (err) {
        console.error('Dashboard initialization error:', err)
        setError('Failed to initialize dashboard')
        setLoading(false)
      }
    }
    
    initializeDashboard()
  }, [])

  const fetchPartnerData = async () => {
    try {
      setLoading(true)
      console.log('Fetching partner profile and reels...')
      
      const [profileRes, reelsRes] = await Promise.all([
        axiosInstance.get('/api/v1/auth/foodpartner/profile'),
        axiosInstance.get('/api/v1/food/partner/my-reels')
      ])

      console.log('Profile response:', profileRes.data)
      console.log('Reels response:', reelsRes.data)

      if (profileRes.data.status === 'SUCCESS') {
        console.log('Setting partner data:', profileRes.data.data.partner)
        setPartner(profileRes.data.data.partner)
        setStats(profileRes.data.data.stats)
      }

      if (reelsRes.data.success) {
        console.log('Setting reels:', reelsRes.data.data.reels)
        setReels(reelsRes.data.data.reels)
      }

      setError('')
    } catch (err) {
      console.error('Error fetching data:', err)
      console.error('Error status:', err.response?.status)
      console.error('Error details:', err.response?.data)
      
      // Handle 401 - not authenticated
      if (err.response?.status === 401) {
        console.warn('Unauthorized - redirecting to login')
        localStorage.removeItem('partner')
        localStorage.removeItem('authToken')
        navigate('/food-partner/login')
        return
      }
      
      setError('Failed to load dashboard data: ' + (err.response?.data?.message || err.message))
    } finally {
      setLoading(false)
    }
  }

  const showSuccess = (message) => {
    setSuccess(message)
    setTimeout(() => setSuccess(''), 3000)
  }

  const showError = (message) => {
    setError(message)
    setTimeout(() => setError(''), 3000)
  }

  const handleLogout = async () => {
    try {
      await axiosInstance.get('/api/v1/auth/foodpartner/logout')
      localStorage.removeItem('partner')
      navigate('/food-partner/login')
    } catch (err) {
      console.error('Logout error:', err)
    }
  }

  if (loading) {
    return (
      <div className="dashboard-container">
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="dashboard-container">
      {/* Header */}
      <header className="dashboard-header">
        <div className="header-content">
          <div className="header-left">
            <h1>Dashboard</h1>
            <p>Manage your restaurant & reels</p>
          </div>
          <div className="header-right">
            {partner?.profileImage && (
              <img src={partner.profileImage} alt={partner.name} className="header-avatar" />
            )}
            <div className="header-info">
              <p className="header-name">{partner?.name}</p>
              <button className="logout-btn" onClick={handleLogout}>Logout</button>
            </div>
          </div>
        </div>
      </header>

      {/* Messages */}
      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {/* Tabs */}
      <div className="tabs-container">
        <div className="tabs">
          <button
            className={`tab-button ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            📊 Overview
          </button>
          <button
            className={`tab-button ${activeTab === 'upload' ? 'active' : ''}`}
            onClick={() => setActiveTab('upload')}
          >
            📹 Upload Reel
          </button>
          <button
            className={`tab-button ${activeTab === 'my-reels' ? 'active' : ''}`}
            onClick={() => setActiveTab('my-reels')}
          >
            🎬 My Reels ({reels.length})
          </button>
          <button
            className={`tab-button ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            ⚙️ Settings
          </button>
        </div>
      </div>

      {/* Tab Content */}
      <div className="tabs-content">
        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <Overview partner={partner} stats={stats} reels={reels} />
        )}

        {/* Upload Reel Tab */}
        {activeTab === 'upload' && (
          <UploadReel 
            onSuccess={(msg) => {
              showSuccess(msg)
              fetchPartnerData()
              setActiveTab('my-reels')
            }}
            onError={showError}
          />
        )}

        {/* My Reels Tab */}
        {activeTab === 'my-reels' && (
          <MyReels 
            reels={reels}
            onDelete={() => {
              showSuccess('Reel deleted successfully')
              fetchPartnerData()
            }}
            onError={showError}
          />
        )}

        {/* Profile Settings Tab */}
        {activeTab === 'profile' && (
          <ProfileSettings 
            partner={partner}
            onSuccess={(msg) => {
              showSuccess(msg)
              fetchPartnerData()
            }}
            onError={showError}
          />
        )}
      </div>
    </div>
  )
}

// Overview Component
const Overview = ({ partner, stats, reels }) => {
  const topReels = reels.sort((a, b) => b.likeCount - a.likeCount).slice(0, 3)

  return (
    <div className="tab-content">
      <div className="overview-stats">
        <StatCard icon="📹" label="Total Reels" value={stats.reelCount} />
        <StatCard icon="❤️" label="Total Likes" value={stats.totalLikes} />
        <StatCard icon="📍" label="Location" value={partner?.address || 'N/A'} />
        <StatCard icon="☎️" label="Contact" value={partner?.phone || 'N/A'} />
      </div>

      {topReels.length > 0 && (
        <div className="top-reels">
          <h3>Top Performing Reels</h3>
          <div className="top-reels-grid">
            {topReels.map((reel) => (
              <div key={reel._id} className="top-reel-card">
                <video src={reel.video} controls className="top-reel-video" />
                <div className="top-reel-info">
                  <p className="reel-name">{reel.name}</p>
                  <p className="reel-likes">❤️ {reel.likeCount} likes</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="delivery-links">
        <h3>Delivery Links</h3>
        <div className="links-grid">
          {partner?.zomatoUrl && (
            <a href={partner.zomatoUrl} target="_blank" rel="noopener noreferrer" className="delivery-link zomato">
              🍔 View on Zomato
            </a>
          )}
          {partner?.swiggtyUrl && (
            <a href={partner.swiggtyUrl} target="_blank" rel="noopener noreferrer" className="delivery-link swiggy">
              🚴 View on Swiggy
            </a>
          )}
          {!partner?.zomatoUrl && !partner?.swiggtyUrl && (
            <p className="no-links">No delivery links added yet</p>
          )}
        </div>
      </div>
    </div>
  )
}

// Stat Card Component
const StatCard = ({ icon, label, value }) => (
  <div className="stat-card">
    <div className="stat-icon">{icon}</div>
    <div className="stat-content">
      <p className="stat-label">{label}</p>
      <p className="stat-value">{value}</p>
    </div>
  </div>
)

// Upload Reel Component
const UploadReel = ({ onSuccess, onError }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    video: null
  })
  const [uploading, setUploading] = useState(false)
  const [videoPreview, setVideoPreview] = useState(null)

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleVideoChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      // Validate file type
      if (!file.type.startsWith('video/')) {
        onError('Please select a valid video file')
        return
      }

      // Validate file size (max 50MB)
      if (file.size > 50 * 1024 * 1024) {
        onError('Video file must be less than 50MB')
        return
      }

      setFormData(prev => ({ ...prev, video: file }))
      
      // Show preview
      const previewUrl = URL.createObjectURL(file)
      setVideoPreview(previewUrl)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    // Validation
    if (!formData.name.trim() || !formData.description.trim() || !formData.price || !formData.video) {
      onError('All fields are required')
      return
    }

    if (isNaN(formData.price) || parseFloat(formData.price) <= 0) {
      onError('Price must be a valid number greater than 0')
      return
    }

    const formDataToSend = new FormData()
    formDataToSend.append('name', formData.name)
    formDataToSend.append('description', formData.description)
    formDataToSend.append('price', formData.price)
    formDataToSend.append('video', formData.video)

    try {
      setUploading(true)
      const response = await axiosInstance.post('/api/v1/food/create', formDataToSend, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })

      if (response.data.success) {
        onSuccess('Reel uploaded successfully!')
        setFormData({ name: '', description: '', price: '', video: null })
        setVideoPreview(null)
      }
    } catch (err) {
      console.error('Upload error:', err)
      onError(err.response?.data?.message || 'Failed to upload reel')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="tab-content">
      <form className="upload-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="name">Dish Name *</label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            placeholder="e.g., Chocolate Cake"
            maxLength={50}
          />
          <span className="char-count">{formData.name.length}/50</span>
        </div>

        <div className="form-group">
          <label htmlFor="description">Description *</label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            placeholder="Describe your dish..."
            maxLength={200}
            rows={4}
          />
          <span className="char-count">{formData.description.length}/200</span>
        </div>

        <div className="form-group">
          <label htmlFor="price">Price (₹) *</label>
          <input
            type="number"
            id="price"
            name="price"
            value={formData.price}
            onChange={handleInputChange}
            placeholder="e.g., 250"
            step="0.01"
            min="0"
          />
        </div>

        <div className="form-group">
          <label htmlFor="video">Video File * (Max 50MB)</label>
          <div className="file-input-wrapper">
            <input
              type="file"
              id="video"
              accept="video/*"
              onChange={handleVideoChange}
            />
            <span className="file-input-label">
              {formData.video ? '✓ ' + formData.video.name : 'Choose a video file...'}
            </span>
          </div>
        </div>

        {videoPreview && (
          <div className="video-preview">
            <p>Video Preview:</p>
            <video src={videoPreview} controls width="100%" />
          </div>
        )}

        <button type="submit" className="submit-btn" disabled={uploading}>
          {uploading ? 'Uploading...' : '📹 Upload Reel'}
        </button>
      </form>
    </div>
  )
}

// My Reels Component
const MyReels = ({ reels, onDelete, onError }) => {
  const [editingReel, setEditingReel] = useState(null)
  const [editForm, setEditForm] = useState({ name: '', description: '', price: '' })
  const [deleting, setDeleting] = useState(null)

  const handleEdit = (reel) => {
    setEditingReel(reel._id)
    setEditForm({ name: reel.name, description: reel.description, price: reel.price })
  }

  const handleSaveEdit = async (reelId) => {
    try {
      const response = await axiosInstance.put(
        `/api/v1/food/partner/update-reel/${reelId}`,
        editForm
      )

      if (response.data.success) {
        setEditingReel(null)
        onDelete()
      }
    } catch (err) {
      onError('Failed to update reel')
    }
  }

  const handleDelete = async (reelId) => {
    if (confirm('Are you sure you want to delete this reel?')) {
      try {
        setDeleting(reelId)
        const response = await axiosInstance.delete(
          `/api/v1/food/partner/delete-reel/${reelId}`
        )

        if (response.data.success) {
          onDelete()
        }
      } catch (err) {
        onError('Failed to delete reel')
      } finally {
        setDeleting(null)
      }
    }
  }

  if (reels.length === 0) {
    return (
      <div className="tab-content">
        <div className="empty-state">
          <p>📹 No reels uploaded yet</p>
          <p>Start by uploading your first reel!</p>
        </div>
      </div>
    )
  }

  return (
    <div className="tab-content">
      <div className="reels-grid">
        {reels.map((reel) => (
          <div key={reel._id} className="reel-management-card">
            <video src={reel.video} controls className="reel-video" />
            
            {editingReel === reel._id ? (
              <div className="reel-edit-form">
                <input
                  type="text"
                  value={editForm.name}
                  onChange={(e) => setEditForm(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Dish name"
                />
                <textarea
                  value={editForm.description}
                  onChange={(e) => setEditForm(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Description"
                />
                <input
                  type="number"
                  value={editForm.price}
                  onChange={(e) => setEditForm(prev => ({ ...prev, price: e.target.value }))}
                  placeholder="Price"
                />
                <div className="edit-buttons">
                  <button onClick={() => handleSaveEdit(reel._id)} className="save-btn">
                    ✓ Save
                  </button>
                  <button onClick={() => setEditingReel(null)} className="cancel-btn">
                    ✕ Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="reel-info">
                <h4>{reel.name}</h4>
                <p className="description">{reel.description}</p>
                <div className="reel-footer">
                  <span className="price">₹{reel.price}</span>
                  <span className="likes">❤️ {reel.likeCount}</span>
                </div>
                <div className="reel-actions">
                  <button
                    className="edit-btn"
                    onClick={() => handleEdit(reel)}
                  >
                    ✏️ Edit
                  </button>
                  <button
                    className="delete-btn"
                    onClick={() => handleDelete(reel._id)}
                    disabled={deleting === reel._id}
                  >
                    {deleting === reel._id ? '⏳...' : '🗑️ Delete'}
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

// Profile Settings Component
const ProfileSettings = ({ partner, onSuccess, onError }) => {
  const [activeSubTab, setActiveSubTab] = useState('personal')
  
  return (
    <div className="tab-content">
      <div className="settings-subtabs">
        <button
          className={`subtab-btn ${activeSubTab === 'personal' ? 'active' : ''}`}
          onClick={() => setActiveSubTab('personal')}
        >
          👤 Personal Info
        </button>
        <button
          className={`subtab-btn ${activeSubTab === 'delivery' ? 'active' : ''}`}
          onClick={() => setActiveSubTab('delivery')}
        >
          🚚 Delivery Links
        </button>
        <button
          className={`subtab-btn ${activeSubTab === 'image' ? 'active' : ''}`}
          onClick={() => setActiveSubTab('image')}
        >
          📷 Profile Image
        </button>
      </div>

      {activeSubTab === 'personal' && (
        <PersonalInfoForm partner={partner} onSuccess={onSuccess} onError={onError} />
      )}
      {activeSubTab === 'delivery' && (
        <DeliveryLinksForm partner={partner} onSuccess={onSuccess} onError={onError} />
      )}
      {activeSubTab === 'image' && (
        <ProfileImageForm partner={partner} onSuccess={onSuccess} onError={onError} />
      )}
    </div>
  )
}

// Personal Info Form
const PersonalInfoForm = ({ partner, onSuccess, onError }) => {
  const [formData, setFormData] = useState({
    name: partner?.name || '',
    contactName: partner?.contactName || '',
    phone: partner?.phone || '',
    address: partner?.address || ''
  })
  const [saving, setSaving] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!formData.name || !formData.contactName || !formData.phone || !formData.address) {
      onError('All fields are required')
      return
    }

    try {
      setSaving(true)
      const response = await axiosInstance.put(
        '/api/v1/auth/foodpartner/profile',
        formData
      )

      if (response.data.status === 'SUCCESS') {
        onSuccess('Profile updated successfully!')
      }
    } catch (err) {
      onError(err.response?.data?.message || 'Failed to update profile')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="settings-form" onSubmit={handleSubmit}>
      <div className="form-group">
        <label>Restaurant Name</label>
        <input
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
        />
      </div>

      <div className="form-group">
        <label>Contact Name</label>
        <input
          type="text"
          name="contactName"
          value={formData.contactName}
          onChange={handleChange}
        />
      </div>

      <div className="form-group">
        <label>Phone Number</label>
        <input
          type="tel"
          name="phone"
          value={formData.phone}
          onChange={handleChange}
        />
      </div>

      <div className="form-group">
        <label>Address</label>
        <textarea
          name="address"
          value={formData.address}
          onChange={handleChange}
          rows={3}
        />
      </div>

      <button type="submit" className="submit-btn" disabled={saving}>
        {saving ? '💾 Saving...' : '💾 Save Changes'}
      </button>
    </form>
  )
}

// Delivery Links Form
const DeliveryLinksForm = ({ partner, onSuccess, onError }) => {
  const [formData, setFormData] = useState({
    zomatoUrl: partner?.zomatoUrl || '',
    swiggtyUrl: partner?.swiggtyUrl || ''
  })
  const [saving, setSaving] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!formData.zomatoUrl && !formData.swiggtyUrl) {
      onError('At least one delivery link is required')
      return
    }

    try {
      setSaving(true)
      const response = await axiosInstance.put(
        '/api/v1/auth/foodpartner/delivery-links',
        formData
      )

      if (response.data.status === 'SUCCESS') {
        onSuccess('Delivery links updated successfully!')
      }
    } catch (err) {
      onError(err.response?.data?.message || 'Failed to update delivery links')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="settings-form" onSubmit={handleSubmit}>
      <div className="form-group">
        <label>Zomato URL</label>
        <input
          type="url"
          name="zomatoUrl"
          value={formData.zomatoUrl}
          onChange={handleChange}
          placeholder="https://zomato.com/..."
        />
        <small>Leave empty if not applicable</small>
      </div>

      <div className="form-group">
        <label>Swiggy URL</label>
        <input
          type="url"
          name="swiggtyUrl"
          value={formData.swiggtyUrl}
          onChange={handleChange}
          placeholder="https://swiggy.com/..."
        />
        <small>Leave empty if not applicable</small>
      </div>

      <button type="submit" className="submit-btn" disabled={saving}>
        {saving ? '💾 Saving...' : '💾 Save Changes'}
      </button>
    </form>
  )
}

// Profile Image Form
const ProfileImageForm = ({ partner, onSuccess, onError }) => {
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState(partner?.profileImage)
  const [uploading, setUploading] = useState(false)

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      if (!file.type.startsWith('image/')) {
        onError('Please select a valid image file')
        return
      }

      if (file.size > 5 * 1024 * 1024) {
        onError('Image must be less than 5MB')
        return
      }

      setImageFile(file)
      const previewUrl = URL.createObjectURL(file)
      setImagePreview(previewUrl)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!imageFile) {
      onError('Please select an image')
      return
    }

    const formData = new FormData()
    formData.append('profileImage', imageFile)

    try {
      setUploading(true)
      const response = await axiosInstance.put(
        '/api/v1/auth/foodpartner/profile-image',
        formData,
        {
          headers: { 'Content-Type': 'multipart/form-data' }
        }
      )

      if (response.data.status === 'SUCCESS') {
        onSuccess('Profile image updated successfully!')
        setImageFile(null)
      }
    } catch (err) {
      onError(err.response?.data?.message || 'Failed to update profile image')
    } finally {
      setUploading(false)
    }
  }

  return (
    <form className="settings-form" onSubmit={handleSubmit}>
      {imagePreview && (
        <div className="image-preview-container">
          <img src={imagePreview} alt="Preview" className="image-preview" />
        </div>
      )}

      <div className="form-group">
        <label htmlFor="profileImage">Upload New Image</label>
        <div className="file-input-wrapper">
          <input
            type="file"
            id="profileImage"
            accept="image/*"
            onChange={handleImageChange}
          />
          <span className="file-input-label">
            {imageFile ? '✓ ' + imageFile.name : 'Choose an image file...'}
          </span>
        </div>
        <small>Max 5MB, supported formats: JPG, PNG, WebP</small>
      </div>

      <button type="submit" className="submit-btn" disabled={uploading || !imageFile}>
        {uploading ? '📷 Uploading...' : '📷 Upload Image'}
      </button>
    </form>
  )
}

export default FoodPartnerDashboard
