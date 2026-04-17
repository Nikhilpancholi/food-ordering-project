import React, { useState, useEffect, useRef } from 'react'
import axiosInstance from '../utils/axiosConfig'
import { useNavigate } from 'react-router-dom'
import ReelCard from './ReelCard.jsx'
import '../styles/reels-feed.css'

const ReelsFeed = () => {
  const [reels, setReels] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    checkAuth()
    fetchReels()
  }, [])

  const checkAuth = async () => {
    try {
      // Try to fetch user-specific data to check if logged in
      const response = await axiosInstance.get('/api/v1/food/get-all-with-likes')
      if (response.status === 200) {
        setIsLoggedIn(true)
      }
    } catch (err) {
      setIsLoggedIn(false)
    }
  }

  const fetchReels = async () => {
    try {
      setLoading(true)
      const endpoint = isLoggedIn ? '/get-all-with-likes' : '/get-all'
      const response = await axiosInstance.get(`/api/v1/food${endpoint}`)

      if (response.data.success) {
        setReels(response.data.data)
        setError('')
      }
    } catch (err) {
      console.error('Error fetching reels:', err)
      setError('Failed to load reels. Please try again.')
      setReels([])
    } finally {
      setLoading(false)
    }
  }

  const handleLikeToggle = async (reelId, currentLikeStatus) => {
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
      setError('Failed to update like status')
    }
  }

  const handleViewStore = (partnerId) => {
    if (partnerId) {
      navigate(`/restaurant/${partnerId}`)
    }
  }

  if (loading) {
    return (
      <div className="reels-feed-container">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading reels...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="reels-feed-container">
      <div className="reels-feed-header">
        <h1>Discover Meals</h1>
        <p>Swipe through delicious food videos</p>
      </div>

      {error && <div className="error-message">{error}</div>}

      {reels.length === 0 ? (
        <div className="empty-state">
          <p>No reels available yet. Check back soon!</p>
        </div>
      ) : (
        <div className="reels-container">
          {reels.map((reel) => (
            <ReelCard
              key={reel._id}
              reel={reel}
              onLike={handleLikeToggle}
              onViewStore={handleViewStore}
              isLoggedIn={isLoggedIn}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default ReelsFeed
