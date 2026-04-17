import axios from 'axios'

// Create axios instance with default config
const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
  withCredentials: true, // Always include credentials for CORS requests
  headers: {
    'Content-Type': 'application/json',
  },
})

// Response interceptor - just reject the promise, let components handle errors
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    // Don't auto-redirect - let each component handle its own errors
    return Promise.reject(error)
  }
)

export default axiosInstance
