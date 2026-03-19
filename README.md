# FuelIQ — Vehicle Cost Calculator

An immersive, dark-themed single-page website for comparing the true cost of owning a **Diesel**, **Petrol**, or **Electric Vehicle (EV)**.

## 📁 Files

```
vehicle-cost-calculator/
├── index.html   — Main HTML (structure & content)
├── style.css    — All styles (dark industrial aesthetic)
├── app.js       — Calculator logic & chart rendering
└── README.md    — This file
```

## 🚀 How to Run

Just open `index.html` in any modern browser — **no server, no build step, no dependencies** (fonts load from Google Fonts CDN).

## ✨ Features

### 3-Step Input Flow
1. **Usage** — Daily distance, driving days/week, city/highway/mixed type
2. **Fuel & Energy** — Per-litre fuel prices, mileage, electricity tariff & EV range
3. **Vehicle Costs** — Purchase price, insurance, maintenance, ownership period & depreciation rate

### Rich Results
- **Winner Banner** — Instantly highlights the cheapest option
- **Annual Cost Cards** — Full breakdown: energy, insurance, maintenance, depreciation
- **Animated Bar Chart** — Side-by-side comparison for each cost category
- **Ownership Projection Graph** — SVG line chart showing cumulative cost over your chosen ownership period
- **CO₂ Emissions** — Annual emissions in kg for each vehicle type

## 🎨 Design

- **Aesthetic**: Dark industrial / road-noir
- **Fonts**: Bebas Neue (display), DM Sans (body), Space Mono (numbers/labels)
- **Colors**: Amber (diesel), Red (petrol), Teal/Green (EV)
- **Fully responsive** for mobile

## 🧮 Calculation Logic

| Component | Formula |
|-----------|---------|
| Annual fuel cost | `(annual_km / mileage) × fuel_price` |
| Efficiency adjustment | ×0.85 city, ×1.0 mixed, ×1.1 highway |
| Annual depreciation | `vehicle_price × depreciation_rate` |
| Total annual cost | `fuel + insurance + maintenance + depreciation` |
| CO₂ (diesel) | `annual_km × 171 g/km` |
| CO₂ (petrol) | `annual_km × 192 g/km` |
| CO₂ (EV, India grid) | `annual_km × 50 g/km` |

## 🛠 Customisation

- Change default input values in `app.js` → `gatherInputs()` fallback values
- Adjust CO₂ emission factors in the `calculate()` function
- Modify color scheme via CSS variables in `style.css`
