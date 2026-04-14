# Auth UI Documentation

## Project Structure

```
src/
├── styles/
│   ├── variables.css       # CSS variables & theme (light/dark)
│   └── auth-form.css       # Shared auth form styles
└── pages/
    └── auth/
        ├── UserLogin.jsx
        ├── UserRegister.jsx
        ├── FoodPartnerLogin.jsx
        └── FoodPartnerRegister.jsx
```

## Features

### 🎨 Theme System
- **Centralized CSS Variables** in `variables.css`
- **Automatic Light/Dark Mode** using `prefers-color-scheme` media query
- **Seamless transitions** between themes

### 📱 Response Design
- Mobile-first approach
- Responsive grid layout
- Touch-friendly input sizing

### ♿ Accessibility
- WCAG compliant
- High contrast support
- Reduced motion support
- Semantic HTML structure

### 🎯 Minimal & Clean UI
- Simple, modern design philosophy
- Consistent spacing using CSS variables
- Smooth transitions and hover effects
- Professional gradient logo

## CSS Variables Available

### Colors
```css
--color-primary: Main brand color (orange)
--color-secondary: Secondary color
--color-background: Page background
--color-surface: Component surface
--color-text-primary: Main text color
--color-text-secondary: Secondary text
--color-border: Border color
--color-success, --color-error, --color-warning, --color-info
```

### Spacing
```css
--spacing-xs: 0.25rem
--spacing-sm: 0.5rem
--spacing-md: 1rem
--spacing-lg: 1.5rem
--spacing-xl: 2rem
--spacing-2xl: 3rem
```

### Typography
```css
--font-family: System fonts
--font-size-xs to --font-size-2xl
--font-weight-normal: 400
--font-weight-medium: 500
--font-weight-semibold: 600
--font-weight-bold: 700
```

### Other Variables
- `--radius-sm` to `--radius-xl` - Border radius
- `--shadow-sm` to `--shadow-xl` - Box shadows
- `--transition-fast`, `--transition-base`, `--transition-slow` - Animation timing

## Creating New Pages

To create new pages using the same theme:

1. Import the CSS:
```jsx
import '../../../styles/auth-form.css'
```

2. Use the CSS classes:
```jsx
<div className="auth-container">
  <div className="auth-wrapper">
    <div className="auth-header">
      <div className="auth-logo">YourLogo</div>
      <h1 className="auth-title">Title</h1>
      <p className="auth-subtitle">Subtitle</p>
    </div>
    <form className="auth-form">
      <div className="form-group">
        <label className="form-label">Label</label>
        <input className="form-input" type="text" />
      </div>
      <button className="btn btn-primary">Submit</button>
    </form>
  </div>
</div>
```

## Customization

To change brand colors or theme:

1. Edit `src/styles/variables.css`
2. Update color values in both light and dark theme sections
3. Changes apply automatically throughout the app

## Theme Detection

The app automatically uses:
- **Light mode** if system setting is light
- **Dark mode** if system setting is dark
- No manual toggle needed - respects OS preference
