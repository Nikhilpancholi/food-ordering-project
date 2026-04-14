import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import '../../styles/auth-form.css'
import axios from 'axios'

const FoodPartnerRegister = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    try {
      // Get form values
      const name = e.target.name.value.trim()
      const contactName = e.target.contactName.value.trim()
      const email = e.target.email.value.trim()
      const phone = e.target.phone.value.trim()
      const address = e.target.address.value.trim()
      const password = e.target.password.value

      console.log('Partner Registration values:', { name, contactName, email, phone, address, password })

      // Validation
      if (!name || !contactName || !email || !phone || !address || !password) {
        setError('All fields are required')
        return
      }

      if (name.length < 3) {
        setError('Restaurant name must be at least 3 characters')
        return
      }

      if (contactName.length < 3) {
        setError('Contact person name must be at least 3 characters')
        return
      }

      // Email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(email)) {
        setError('Please enter a valid email address')
        return
      }

      // Phone validation
      const phoneRegex = /^[\d\s\-\+\(\)]+$/
      if (!phoneRegex.test(phone) || phone.length < 10) {
        setError('Please enter a valid phone number')
        return
      }

      if (address.length < 5) {
        setError('Please enter a valid address')
        return
      }

      if (password.length < 8) {
        setError('Password must be at least 8 characters')
        return
      }

      // API call
      setLoading(true)
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000'
      const response = await axios.post(`${apiUrl}/api/v1/auth/foodpartner/register`, {
        name,
        contactName,
        email,
        phone,
        address,
        password,
      }, { 
        withCredentials: true 
      })

      if (response.status === 201 && response.data?.status === 'SUCCESS') {
        setSuccess('Registration successful! Redirecting to create restaurant profile...')
        console.log('Partner Registration successful:', response.data)

        // Store partner data and token
        const partnerData = response.data.data
        localStorage.setItem('partner', JSON.stringify(partnerData))

        // Store token if provided
        if (response.data.token) {
          localStorage.setItem('authToken', response.data.token)
        }

        // Clear form
        e.target.reset()

        // Redirect to CreateFoodPartner page after 1.5 seconds
        setTimeout(() => {
          navigate('/create-food-partner')
        }, 1500)
      }
    } catch (err) {
      console.error('Partner Registration error:', err)
      if (err.response?.data?.message) {
        setError(err.response.data.message)
      } else if (err.response?.status === 409) {
        setError('Email already registered')
      } else if (err.response?.status === 400) {
        setError(err.response.data?.error || 'Invalid registration data')
      } else if (err.message === 'Network Error') {
        setError('Unable to connect to server. Please try again.')
      } else {
        setError(err.response?.data?.error || 'Registration failed. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }
  return (
    <div className="auth-container">
      <div className="auth-wrapper">
        {/* Header */}
        <div className="auth-header">
          <div className="partner-badge">Partner Portal</div>
          <div className="auth-logo">FoodHub</div>
          <h1 className="auth-title">Register Your Restaurant</h1>
          <p className="auth-subtitle">Join our network and reach more customers</p>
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

          {/* Restaurant Name */}
          <div className="form-group">
            <label className="form-label">Restaurant Name</label>
            <input
              type="text"
              name="name"
              className="form-input"
              placeholder="Your restaurant name"
              required
            />
          </div>

          {/* Contact Person */}
          <div className="form-group">
            <label className="form-label">Contact Person Name</label>
            <input
              type="text"
              name="contactName"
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
              placeholder="partner@restaurant.com"
              required
            />
          </div>

          {/* Phone */}
          <div className="form-group">
            <label className="form-label">Phone Number</label>
            <input
              type="tel"
              name="phone"
              className="form-input"
              placeholder="+1 (555) 000-0000"
              required
            />
          </div>

          {/* Address */}
          <div className="form-group">
            <label className="form-label">Restaurant Address</label>
            <input
              type="text"
              name="address"
              className="form-input"
              placeholder="123 Main Street, City"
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
            {loading ? 'Registering...' : 'Register Restaurant'}
          </button>
        </form>

        {/* Footer */}
        <div className="auth-footer">
          <p className="auth-footer-text">
            Already registered?{' '}
            <a href="/food-partner/login" className="auth-footer-link">
              Sign in
            </a>
          </p>
        </div>

        {/* Role Switch */}
        <div style={{ marginTop: 'var(--spacing-2xl)', paddingTop: 'var(--spacing-xl)', borderTop: '1px solid var(--color-border)' }}>
          <p className="auth-footer-text" style={{ marginBottom: 'var(--spacing-md)', fontSize: 'var(--font-size-xs)' }}>
            Are you a customer?
          </p>
          <a href="/user/register" className="btn btn-secondary">
            Register as Customer
          </a>
        </div>
      </div>
    </div>
  )
}

export default FoodPartnerRegister
