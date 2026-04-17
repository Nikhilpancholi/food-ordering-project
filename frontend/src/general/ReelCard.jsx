import React, { useState, useRef, useEffect } from 'react'

const ReelCard = ({ reel, onLike, onViewStore, isLoggedIn }) => {
  const [isPlaying, setIsPlaying] = useState(false)
  const [videoReady, setVideoReady] = useState(false)
  const videoRef = useRef(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && videoRef.current) {
            videoRef.current.play().catch(() => {})
            setIsPlaying(true)
          } else if (videoRef.current) {
            videoRef.current.pause()
            setIsPlaying(false)
          }
        })
      },
      { threshold: 0.7 }
    )

    if (videoRef.current) {
      observer.observe(videoRef.current)
    }

    return () => {
      if (videoRef.current) {
        observer.unobserve(videoRef.current)
      }
    }
  }, [])

  const handlePlayPause = () => {
    if (videoRef.current) {
      if (videoRef.current.paused) {
        videoRef.current.play()
        setIsPlaying(true)
      } else {
        videoRef.current.pause()
        setIsPlaying(false)
      }
    }
  }

  return (
    <div className="reel-card">
      <div className="reel-video-wrapper">
        <video
          ref={videoRef}
          src={reel.video}
          onClick={handlePlayPause}
          onLoadedMetadata={() => setVideoReady(true)}
          loop
          muted
          playsInline
          className="reel-video"
        />

        {!isPlaying && videoReady && (
          <div className="play-button-overlay" onClick={handlePlayPause}>
            <div className="play-button">
              <svg viewBox="0 0 24 24" fill="white">
                <path d="M8 5v14l11-7z" />
              </svg>
            </div>
          </div>
        )}

        <div className="reel-gradient-overlay"></div>

        <div className="reel-content">
          <div className="reel-info-top">
            <div className="restaurant-info" onClick={() => {
              const partnerId = reel.foodPartner?._id
              if (partnerId) onViewStore(partnerId)
            }}>
              <div className="restaurant-avatar">
                {reel.foodPartner.profileImage ? (
                  <img src={reel.foodPartner.profileImage} alt={reel.foodPartner.name} />
                ) : (
                  <div className="avatar-placeholder">
                    {reel.foodPartner.name.charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
              <div className="restaurant-name">
                <p>{reel.foodPartner.name}</p>
              </div>
            </div>
          </div>

          <div className="reel-info-bottom">
            <div className="food-details">
              <h3>{reel.name}</h3>
              <p className="food-description">{reel.description}</p>
              <p className="food-price">₹{reel.price}</p>
            </div>

            <div className="reel-actions">
              <button
                className={`like-button ${reel.isLiked ? 'liked' : ''}`}
                onClick={() => onLike(reel._id, reel.isLiked)}
                title={isLoggedIn ? 'Like this reel' : 'Login to like'}
              >
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                </svg>
                <span className="like-count">{reel.likeCount || 0}</span>
              </button>

              <button
                className="view-store-button"
                onClick={() => {
                  const id = typeof reel.foodPartner === 'string' ? reel.foodPartner : reel.foodPartner?._id
                  if (id) onViewStore(id)
                }}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                  <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
                </svg>
                View Store
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ReelCard
