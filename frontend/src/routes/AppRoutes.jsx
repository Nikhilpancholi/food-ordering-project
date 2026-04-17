import React from 'react'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom'
import UserLogin from '../pages/auth/UserLogin.jsx'
import UserRegister from '../pages/auth/UserRegister.jsx'
import FoodPartnerLogin from '../pages/auth/FoodPartnerLogin.jsx'
import FoodPartnerRegister from '../pages/auth/FoodPartnerRegister.jsx'
import CreateFoodPartner from '../food-partner/CreateFoodPartner.jsx'
import Profile from '../food-partner/Profile.jsx'
import FoodPartnerDashboard from '../food-partner/FoodPartnerDashboard.jsx'
import ReelsFeed from '../general/ReelsFeed.jsx'
import RestaurantProfile from '../general/RestaurantProfile.jsx'

const AppRoutes = () => {
  return (
    <Router>
      <Routes>
        <Route path="/user/register" element={<UserRegister />} />
        <Route path="/user/login" element={<UserLogin />} />
        <Route path="/food-partner/register" element={<FoodPartnerRegister />} />
        <Route path="/food-partner/login" element={<FoodPartnerLogin />} />
        <Route path="/create-food-partner" element={<CreateFoodPartner />} />
        <Route path="/food-partner/profile" element={<Profile />} />
        <Route path="/food-partner/dashboard" element={<FoodPartnerDashboard />} />
        <Route path="/restaurant/:partnerId" element={<RestaurantProfile />} />
        <Route path="/" element={<ReelsFeed />} />
      </Routes>
    </Router>
  )
}

export default AppRoutes
