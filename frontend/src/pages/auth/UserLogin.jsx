import React, { useState } from 'react'
import '../../styles/auth-form.css'
import axiosInstance from '../../utils/axiosConfig'
import { useNavigate } from 'react-router-dom'
const UserLogin = () => {
  console.log('🔵 UserLogin component rendering')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    console.log('=== USER HANDLESUBMIT CALLED ===')
    e.preventDefault()
    console.log('Form submission intercepted')
    setError('')
    setSuccess('')

    try {
      // Get form values
      const email = e.target.email.value.trim()
      const password = e.target.password.value
      const rememberMe = e.target.remember.checked

      console.log('Login values:', { email, password, rememberMe })

      // Validation
      if (!email || !password) {
        setError('Email and password are required')
        return
      }

      // Email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(email)) {
        setError('Please enter a valid email address')
        return
      }

      setLoading(true)
      const response = await axiosInstance.post('/api/v1/auth/user/login', {
        email,
        password,
      })

      console.log('API response:', response)

      if (response.status === 200 && response.data?.status === 'SUCCESS') {
        setSuccess('Login successful! Redirecting...')
        console.log('User login successful:', response.data)

        // Store user data - extract user from data
        const userData = response.data.data.user
        console.log('Storing user data:', userData)
        localStorage.setItem('user', JSON.stringify(userData))
        console.log('User data stored, verify:', localStorage.getItem('user'))

        // Token is sent as httpOnly cookie automatically

        // Store remember me preference
        if (rememberMe) {
          localStorage.setItem('rememberMe', 'true')
          localStorage.setItem('savedEmail', email)
        } else {
          localStorage.removeItem('rememberMe')
          localStorage.removeItem('savedEmail')
        }

        // Clear form
        e.target.reset()

        // Debug: log before navigation
        console.log('About to navigate to home page')
        
        // Redirect to home using both methods for reliability
        navigate('/')
        // Fallback: redirect via window.location after a brief delay
        setTimeout(() => {
          console.log('Using window.location fallback')
          window.location.href = '/'
        }, 500)
      } else {
        setError('Login failed: Invalid response from server')
        console.error('Unexpected response structure:', response.data)
      }
    } catch (err) {
      console.error('Login error:', err)
      if (err.response?.data?.message) {
        setError(err.response.data.message)
      } else if (err.response?.status === 401) {
        setError('Invalid email or password')
      } else if (err.response?.status === 404) {
        setError('User not found')
      } else if (err.message === 'Network Error') {
        setError('Unable to connect to server. Please try again.')
      } else {
        setError(err.response?.data?.error || 'Login failed. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  // Load remember me data on component mount
  React.useEffect(() => {
    const rememberMe = localStorage.getItem('rememberMe') === 'true'
    const savedEmail = localStorage.getItem('savedEmail')

    if (rememberMe && savedEmail) {
      const emailInput = document.querySelector('input[name="email"]')
      const rememberCheckbox = document.querySelector('input[name="remember"]')
      if (emailInput) emailInput.value = savedEmail
      if (rememberCheckbox) rememberCheckbox.checked = true
    }
  }, [])

  return (
    <div className="auth-container">
      <div className="auth-wrapper">
        {/* Header */}
        <div className="auth-header">
          <div className="auth-logo">FoodHub</div>
          <h1 className="auth-title">Welcome Back</h1>
          <p className="auth-subtitle">Sign in to explore delicious food near you</p>
        </div>

        {/* Form */}
        <form className="auth-form" onSubmit={handleSubmit}>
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
              placeholder="Enter your password"
              required
            />
          </div>

          {/* Remember Me */}
          <div className="form-group-checkbox">
            <input type="checkbox" id="remember" name="remember" className="form-checkbox" />
            <label htmlFor="remember" className="form-checkbox-label">
              Remember me
            </label>
          </div>

          {/* Submit Button */}
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        {/* Footer */}
        <div className="auth-footer">
          <p className="auth-footer-text">
            Don't have an account?{' '}
            <a href="/user/register" className="auth-footer-link">
              Create one
            </a>
          </p>
          <p className="auth-footer-text">
            <a href="#" className="auth-footer-link">
              Forgot password?
            </a>
          </p>
        </div>

        {/* Role Switch */}
        <div style={{ marginTop: 'var(--spacing-2xl)', paddingTop: 'var(--spacing-xl)', borderTop: '1px solid var(--color-border)' }}>
          <p className="auth-footer-text" style={{ marginBottom: 'var(--spacing-md)', fontSize: 'var(--font-size-xs)' }}>
            Are you a restaurant?
          </p>
          <a href="/food-partner/login" className="btn btn-secondary">
            Sign in as Food Partner
          </a>
        </div>
      </div>
    </div>
  )
}

export default UserLogin
