import React, { useState, useEffect } from 'react'
import axios from 'axios'
import '../styles/partner-profile.css'

const Profile = () => {
  const [partner, setPartner] = useState(null)
  const [videos, setVideos] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Fetch partner profile data on component mount
  useEffect(() => {
    fetchPartnerData()
  }, [])

  const fetchPartnerData = async () => {
    try {
      setLoading(true)
      setError('')
      
      // Get partner data from localStorage
      const partnerData = localStorage.getItem('partner')
      if (partnerData) {
        const parsedData = JSON.parse(partnerData)
        setPartner(parsedData)

        // Fetch videos for this partner
        const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000'
        const response = await axios.get(
          `${apiUrl}/api/v1/food/get-all`,
          {
            withCredentials: true,
          }
        )

        if (response.data?.data) {
          // Filter videos for this partner
          const partnerVideos = response.data.data.filter(
            (video) => video.foodPartner === parsedData._id || video.foodPartner === parsedData.id
          )
          setVideos(partnerVideos || [])
        }
      } else {
        setError('Partner data not found. Please log in again.')
      }
    } catch (err) {
      console.error('Error fetching partner data:', err)
      setError('Failed to load profile data.')
    } finally {
      setLoading(false)
    }
  }

  // Loading state
  if (loading) {
    return (
      <div className="partner-profile-container">
        <div className="profile-loading">
          <div className="loading-spinner"></div>
        </div>
      </div>
    )
  }

  // Error state
  if (error || !partner) {
    return (
      <div className="partner-profile-container">
        <div className="profile-error">
          <div style={{ fontSize: '2.5rem' }}>⚠️</div>
          <div>{error || 'Unable to load profile'}</div>
          <button
            className="reel-button"
            style={{ width: '200px' }}
            onClick={fetchPartnerData}
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="partner-profile-container">
      {/* Profile Header */}
      <div className="profile-header">
        {/* Profile Image */}
        <div className="profile-image">
          {partner.profileImage ? (
            <img src={partner.profileImage} alt={partner.name} />
          ) : (
            <div className="profile-image-placeholder">🍽️</div>
          )}
        </div>

        {/* Profile Info */}
        <div className="profile-info">
          <h1 className="profile-name">{partner.name}</h1>
          <div className="profile-address">
            <span className="address-icon">📍</span>
            <span>{partner.address || 'Address not provided'}</span>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="profile-stats">
        <div className="stat-card">
          <div className="stat-label">Total Meals</div>
          <div className="stat-value">{videos.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Customer Rating</div>
          <div className="stat-value">
            {partner.rating ? `${partner.rating}⭐` : '5⭐'}
          </div>
        </div>
      </div>

      {/* Videos Grid */}
      {videos.length > 0 && (
        <div className="videos-section">
          <h2 className="videos-title">Menu Items</h2>
          <div className="videos-grid">
            {videos.map((video) => (
              <div key={video._id} className="video-item">
                {video.video ? (
                  <>
                    <video src={video.video} />
                    <div className="play-icon">▶️</div>
                  </>
                ) : (
                  <div className="video-placeholder">🎥</div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty Videos State */}
      {videos.length === 0 && (
        <div style={{ textAlign: 'center', marginTop: '2rem' }}>
          <div style={{ fontSize: '2rem', opacity: 0.5 }}>📹</div>
          <p style={{ color: 'var(--color-text-secondary)' }}>
            No menu items added yet
          </p>
        </div>
      )}
    </div>
  )
}

export default Profile
