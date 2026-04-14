import React, { useState, useEffect, useRef } from 'react'
import axios from 'axios'
import '../styles/reels.css'

const Home = () => {
  const [videos, setVideos] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const videoRefs = useRef({})

  // Fetch food data on component mount
  useEffect(() => {
    fetchFoodItems()
  }, [])

  // Setup Intersection Observer for autoplay
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const video = videoRefs.current[entry.target.dataset.videoId]
          if (video) {
            if (entry.isIntersecting) {
              // Video is in view - play it
              video.play().catch((err) => console.log('Play error:', err))
            } else {
              // Video is out of view - pause it
              video.pause()
              video.currentTime = 0
            }
          }
        })
      },
      {
        threshold: 0.9, // 90% of the video must be visible
      }
    )

    // Observe all videos
    Object.keys(videoRefs.current).forEach((videoId) => {
      const videoElement = videoRefs.current[videoId]
      if (videoElement && videoElement.parentElement) {
        observer.observe(videoElement.parentElement.querySelector('video'))
      }
    })

    return () => {
      observer.disconnect()
    }
  }, [videos])

  const fetchFoodItems = async () => {
    try {
      setLoading(true)
      setError('')
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000'
      const response = await axios.get(`${apiUrl}/api/v1/food/get-all`, {
        withCredentials: true,
      })

      if (response.data?.success && response.data?.data) {
        setVideos(response.data.data)
      } else if (response.data?.data) {
        setVideos(response.data.data)
      } else {
        setVideos([])
      }
    } catch (err) {
      console.error('Error fetching food items:', err)
      setError('Failed to load videos. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleVisitStore = (foodPartnerId) => {
    console.log('Visit store:', foodPartnerId)
    // TODO: Navigate to food partner store page
  }

  // Loading state
  if (loading) {
    return (
      <div className="reel-loading">
        <div className="loading-spinner"></div>
      </div>
    )
  }

  // Error state
  if (error && videos.length === 0) {
    return (
      <div className="reel-error">
        <div className="error-icon">⚠️</div>
        <div className="error-message">Oops! Something went wrong</div>
        <div className="error-description">{error}</div>
        <button className="retry-button" onClick={fetchFoodItems}>
          Retry
        </button>
      </div>
    )
  }

  // Empty state
  if (!videos || videos.length === 0) {
    return (
      <div className="reel-empty">
        <div className="empty-icon">🍽️</div>
        <div className="empty-message">No videos available</div>
        <div className="empty-description">Check back soon for more delicious content!</div>
      </div>
    )
  }

  return (
    <div className="reels-container">
      {videos.map((video) => (
        <div key={video._id} className="reel">
          {/* Video */}
          <video
            ref={(el) => {
              if (el) videoRefs.current[video._id] = el
            }}
            data-video-id={video._id}
            className="reel-video"
            src={video.video}
            controls={false}
            muted
            loop
            playsInline
            onError={(e) => console.error('Video error:', e)}
          />

          {/* Content Overlay */}
          <div className="reel-content">
            {/* Name and Price in one line */}
            <div className="reel-header">
              {/* Food Name */}
              {video.name && (
                <div className="reel-name">
                  {video.name}
                </div>
              )}

              {/* Price */}
              {video.price && (
                <div className="reel-price">
                  <span className="price-currency">₹</span>
                  {video.price}
                </div>
              )}
            </div>

            {/* Description */}
            {video.description && (
              <div className="reel-description">
                {video.description}
              </div>
            )}

            {/* Visit Store Button */}
            <button
              className="reel-button"
              onClick={() => handleVisitStore(video.foodPartner)}
            >
              Visit Store
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}

export default Home
