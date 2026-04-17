import React, { useState } from 'react'
import '../../styles/auth-form.css'
import axiosInstance from '../../utils/axiosConfig'
import { useNavigate } from 'react-router-dom'

const UserRegister = () => {
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    const navigate = useNavigate()

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        setSuccess('')

        try {
            // Get form values
            const fullName = e.target.fullName.value.trim()
            const email = e.target.email.value.trim()
            const password = e.target.password.value

            console.log('Form values:', { fullName, email, password })

            // Validation
            if (!fullName || !email || !password) {
                setError('All fields are required')
                return
            }

            if (fullName.length < 3) {
                setError('Full name must be at least 3 characters')
                return
            }

            // Email validation
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
            if (!emailRegex.test(email)) {
                setError('Please enter a valid email address')
                return
            }

            if (password.length < 8) {
                setError('Password must be at least 8 characters')
                return
            }

            // API call
            setLoading(true)
            const response = await axiosInstance.post('/api/v1/auth/user/register', {
                fullName,
                email,
                password,
            })

            console.log('API response:', response)
            
            if (response.status === 201 && response.data?.status === 'SUCCESS') {
                setSuccess('Registration successful! Redirecting...')
                
                // Store user data - extract user from data
                const userData = response.data.data.user
                localStorage.setItem('user', JSON.stringify(userData))
                
                // Token is sent as httpOnly cookie automatically
                e.target.reset()
                
                // Redirect immediately
                navigate('/')
            } else {
                setError('Registration failed. Please try again.')
            }
        } catch (err) {
            console.error('Registration error:', err)
            setError(err.response?.data?.message || err.message || 'Registration failed. Please try again.')
        } finally {
            setLoading(false)
        }
    }
  return (
    <div className="auth-container">
      <div className="auth-wrapper">
        {/* Header */}
        <div className="auth-header">
          <div className="auth-logo">FoodHub</div>
          <h1 className="auth-title">Join Us</h1>
          <p className="auth-subtitle">Create an account to start ordering delicious food</p>
        </div>

        {/* Form */}
        <form className="auth-form" onSubmit={handleSubmit} >
          {/* Error Message */}
          {error && (
            <div className="form-message form-message-error">
              ⚠️ {error}
            </div>
          )}

          {/* Success Message */}
          {success && (
            <div className="form-message form-message-success">
              ✓ {success}
            </div>
          )}

          {/* Full Name */}
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input
              type="text"
              name="fullName"
              className="form-input"
              placeholder="John Doe"
              required
            />
          </div>

          {/* Email */}
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              name="email"
              className="form-input"
              placeholder="you@example.com"
              required
            />
          </div>

          {/* Password */}
          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              name="password"
              className="form-input"
              placeholder="At least 8 characters"
              required
            />
          </div>

          {/* Submit Button */}
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        {/* Footer */}
        <div className="auth-footer">
          <p className="auth-footer-text">
            Already have an account?{' '}
            <a href="/user/login" className="auth-footer-link">
              Sign in
            </a>
          </p>
        </div>

        {/* Role Switch */}
        <div style={{ marginTop: 'var(--spacing-2xl)', paddingTop: 'var(--spacing-xl)', borderTop: '1px solid var(--color-border)' }}>
          <p className="auth-footer-text" style={{ marginBottom: 'var(--spacing-md)', fontSize: 'var(--font-size-xs)' }}>
            Are you a restaurant?
          </p>
          <a href="/food-partner/register" className="btn btn-secondary">
            Register as Food Partner
          </a>
        </div>
      </div>
    </div>
  )
}

export default UserRegister
