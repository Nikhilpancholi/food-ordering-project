import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import axiosInstance from '../utils/axiosConfig'
import '../styles/restaurant-profile.css'

const RestaurantProfile = () => {
  const { partnerId } = useParams()
  const navigate = useNavigate()
  const [restaurant, setRestaurant] = useState(null)
  const [reels, setReels] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [isLoggedIn, setIsLoggedIn] = useState(false)

  useEffect(() => {
    // Validate partnerId format
    if (!partnerId) {
      setError('Invalid restaurant ID')
      setLoading(false)
      return
    }
    
    checkAuth()
    fetchRestaurantProfile()
  }, [partnerId])

  const checkAuth = async () => {
    try {
      const response = await axiosInstance.get('/api/v1/food/get-all-with-likes')
      if (response.status === 200) {
        setIsLoggedIn(true)
      }
    } catch {
      setIsLoggedIn(false)
    }
  }

  const fetchRestaurantProfile = async () => {
    try {
      setLoading(true)
      console.log('Fetching restaurant profile for partnerId:', partnerId, 'Type:', typeof partnerId)
      
      const response = await axiosInstance.get(`/api/v1/food/restaurant/${partnerId}`)

      if (response.data.success) {
        setRestaurant(response.data.data.restaurant)
        setReels(response.data.data.reels)
        setError('')
      }
    } catch (err) {
      console.error('Error fetching restaurant profile:', err)
      setError('Failed to load restaurant profile')
    } finally {
      setLoading(false)
    }
  }

  const handleLikeToggle = async (reelId) => {
    if (!isLoggedIn) {
      navigate('/user/login')
      return
    }

    try {
      const response = await axiosInstance.post(
        `/api/v1/food/toggle-like/${reelId}`,
        {}
      )

      if (response.data.success) {
        setReels(reels.map(reel => {
          if (reel._id === reelId) {
            return {
              ...reel,
              isLiked: response.data.isLiked,
              likeCount: response.data.isLiked 
                ? (reel.likeCount || 0) + 1 
                : Math.max(0, (reel.likeCount || 0) - 1)
            }
          }
          return reel
        }))
      }
    } catch (err) {
      console.error('Error toggling like:', err)
    }
  }

  if (loading) {
    return (
      <div className="restaurant-profile-container">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading restaurant...</p>
        </div>
      </div>
    )
  }

  if (error || !restaurant) {
    return (
      <div className="restaurant-profile-container">
        <div className="error-state">
          <p>{error || 'Restaurant not found'}</p>
          <button onClick={() => navigate('/')}>Back to Feed</button>
        </div>
      </div>
    )
  }

  return (
    <div className="restaurant-profile-container">
      <div className="profile-header">
        <button className="back-button" onClick={() => navigate('/')}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
        </button>
      </div>

      <div className="restaurant-banner">
        {restaurant.profileImage && (
          <img src={restaurant.profileImage} alt={restaurant.name} className="banner-image" />
        )}
        <div className="banner-overlay"></div>
      </div>

      <div className="restaurant-info-section">
        <div className="restaurant-header">
          <h1>{restaurant.name}</h1>
          <p className="restaurant-contact">{restaurant.contactName}</p>
        </div>

        <div className="restaurant-details">
          <p className="detail-item">
            <span className="detail-icon">📍</span>
            {restaurant.address}
          </p>
          <p className="detail-item">
            <span className="detail-icon">📞</span>
            {restaurant.phone}
          </p>
          <p className="detail-item">
            <span className="detail-icon">✉️</span>
            {restaurant.email}
          </p>
        </div>

        <div className="delivery-partners">
          <h3>Order Now</h3>
          <div className="partner-links">
            {restaurant.zomatoUrl && (
              <a href={restaurant.zomatoUrl} target="_blank" rel="noopener noreferrer" className="partner-link zomato">
                <span>🍕</span>
                Zomato
              </a>
            )}
            {restaurant.swiggtyUrl && (
              <a href={restaurant.swiggtyUrl} target="_blank" rel="noopener noreferrer" className="partner-link swiggy">
                <span>🍔</span>
                Swiggy
              </a>
            )}
            {!restaurant.zomatoUrl && !restaurant.swiggtyUrl && (
              <p className="no-links">No delivery links available</p>
            )}
          </div>
        </div>

        <div className="reels-stats">
          <p>Total Reels: <strong>{reels.length}</strong></p>
        </div>
      </div>

      <div className="reels-section">
        <h2>All Reels</h2>

        {reels.length === 0 ? (
          <div className="empty-reels">
            <p>No reels posted yet</p>
          </div>
        ) : (
          <div className="reels-grid">
            {reels.map((reel) => (
              <div key={reel._id} className="reel-grid-item">
                <div className="reel-thumbnail">
                  <video src={reel.video} className="thumbnail-video" />
                  <div className="overlay">
                    <div className="play-icon">
                      <svg viewBox="0 0 24 24" fill="white">
                        <path d="M8 5v14l11-7z" />
                      </svg>
                    </div>
                  </div>
                </div>

                <div className="reel-grid-info">
                  <h4>{reel.name}</h4>
                  <p className="reel-description">{reel.description}</p>
                  <div className="reel-footer">
                    <span className="reel-price">₹{reel.price}</span>
                    <button
                      className={`like-icon ${reel.isLiked ? 'liked' : ''}`}
                      onClick={() => handleLikeToggle(reel._id)}
                    >
                      <svg viewBox="0 0 24 24" fill="currentColor">
                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                      </svg>
                      <span>{reel.likeCount || 0}</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default RestaurantProfile
