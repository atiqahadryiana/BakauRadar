# BakauRadar Maps - Quick Start Guide

## 🚀 Get Started in 60 Seconds

### Open the Website
👉 **http://bakauradar-frontend-318095823588.s3-website.ap-southeast-5.amazonaws.com**

### Try the Maps

#### 1. **Inspection Form Map** (Click to set coordinates)
```
Step 1: Scroll to "Location Information" section
Step 2: See interactive map with green marker
Step 3: CLICK anywhere on map
Step 4: Latitude/Longitude fields auto-fill
Step 5: Marker moves to your click location
```

#### 2. **Preview Map** (View inspection zone)
```
Step 1: Fill inspection form (or use test data)
Step 2: Click "Generate Assessment" button
Step 3: Auto-navigates to Preview tab
Step 4: See "Location Map" section
Step 5: Shows green marker + 100m inspection zone
Step 6: Verify location before final submission
```

---

## 🗺️ Map Controls

### Zoom
- **Mouse wheel**: Scroll up/down to zoom
- **Touch**: Pinch with two fingers
- **Buttons**: Click + or - buttons on map
- **Range**: Level 2 (world view) to 19 (street view)

### Pan (Move Around)
- **Mouse**: Click and drag the map
- **Touch**: Swipe across map
- **Arrow keys**: After clicking map, use arrows

### Click Actions
- **Click marker popup**: See location details
- **Click on map**: Sets GPS coordinates (Form only)
- **Double-click**: Zoom in to that location

---

## 📍 Form Map Features

| Feature | Use | How |
|---------|-----|-----|
| **Click to Set** | Auto-fill coordinates | Click map location |
| **Manual Entry** | Precise coordinates | Type lat/long values |
| **Real-time Sync** | See changes instantly | Edit lat/long field |
| **Zoom** | See different areas | Scroll wheel or + button |
| **Pan** | Move around map | Click & drag |
| **Popup** | View coordinates | Click marker |

---

## 🔍 Preview Map Features

| Feature | Purpose | Location |
|---------|---------|----------|
| **Green Marker** | Inspection point | GPS coordinates |
| **100m Circle** | Inspection zone | Dashed green circle |
| **Popup** | Location details | Click marker |
| **Zoom** | Adjust view | Scroll or buttons |
| **GPS Display** | Show coordinates | Below map |

---

## 🎯 Quick Tips

### ✓ Set Coordinates the Easy Way
1. Click on map where you want to inspect
2. Latitude/Longitude auto-fill
3. No typing needed!

### ✓ Verify Location Before Submitting
1. Fill form
2. Click "Generate Assessment"
3. Check Preview map
4. Confirm zone is correct (100m circle)
5. Submit when ready

### ✓ Manual Precision Entry
1. Know exact coordinates? Type them in
2. Map updates automatically
3. Marker shows on map in real-time
4. Verify accuracy visually

### ✓ Mobile Use
1. Maps work great on phones/tablets
2. Use touch gestures: swipe to pan, pinch to zoom
3. Tap map to set coordinates
4. Full keyboard entry also supported

---

## 🌍 Map Data

| Property | Value | Notes |
|----------|-------|-------|
| **Tiles** | OpenStreetMap | Free, worldwide |
| **Attribution** | OSM contributors | Required by license |
| **Coverage** | Global | 2-19 zoom levels |
| **Updates** | Weekly | Community maintained |
| **Cost** | $0 | No API key needed |
| **API Calls** | Unlimited | No rate limits |

---

## 🔧 Troubleshooting

### "Map is blank or white"
- Wait a few seconds for tiles to load
- Scroll down map to trigger render
- Refresh page if still blank
- Check internet connection

### "Marker won't move when I click"
- Ensure map has focus (click it first)
- Try entering coordinates manually
- Verify numbers are in valid range:
  - Latitude: -90 to +90
  - Longitude: -180 to +180

### "Map is slow or laggy"
- Zoom out to lower detail level
- Close other browser tabs
- Try different browser
- Clear cache: Ctrl+Shift+Delete

### "Tiles not loading"
- Check CDN: https://cdnjs.cloudflare.com/
- Disable ad blockers (may block tiles)
- Try refreshing page
- Wait 30 sec for async load

---

## 📱 Mobile & Tablet

### Touch Gestures
```
Scroll ............... Pan (move) around map
Pinch ................ Zoom in/out
Two-finger tap ....... Zoom out
Single tap on marker . Show popup
```

### Form Entry on Mobile
1. Maps work full-size on mobile
2. Click map to set coordinates
3. Touch keyboard enters values
4. Same sync behavior as desktop

### Recommended Browsers
- ✓ Chrome for Android
- ✓ Safari for iOS
- ✓ Firefox Mobile
- ✓ Edge Mobile

---

## 🎨 Map Styling

### Colors (MANGROVECARE Theme)
- **Marker**: Dark green (#0F6D2D) border, bright green (#15803D) fill
- **Zone circle**: Light green (#4ADE80) with dashed outline
- **Overlay**: Semi-transparent (10% opacity)

### Interactive Effects
- **Hover**: Marker grows slightly
- **Click**: Coordinates appear in popup
- **Drag**: Smooth panning animation
- **Zoom**: Smooth zoom with animation

---

## 🚨 Common Issues & Fixes

| Problem | Solution | Time |
|---------|----------|------|
| Map not showing | Refresh page | 2-5 sec |
| Marker not moving | Click map, check zoom | 5-10 sec |
| Tiles pixelated | Zoom in one level | Instant |
| Slow performance | Close tabs, zoom out | 10-30 sec |
| Wrong location | Check lat/long format | Instant |
| Mobile unresponsive | Try different browser | 1 min |

---

## 📊 Map Data Formats

### Latitude/Longitude Format
```
✓ Correct:   3.3298, 101.5184
✓ Correct:   -90 to +90, -180 to +180
✗ Wrong:     3°19'47.3"N 101°31'02.6"E (use degrees only)
✗ Wrong:     N3.3298 E101.5184 (remove N/E letters)
```

### Form Field Values
```
Latitude:    3.3298 to 3.3500
Longitude:   101.5184 to 101.6000
GPS Accuracy: 5.2 (meters)
Elevation:   2.1 (meters above sea level)
Mangrove:    "Kuala Selangor Mangrove Forest"
Plot Zone:   "Zone A - North Section"
```

---

## 🎓 Use Cases

### Scenario 1: Initial Site Survey
1. **Goal**: Identify new inspection location
2. **Action**: Open map, click several locations, compare
3. **Result**: Find best location for tree assessment

### Scenario 2: Return Inspection
1. **Goal**: Revisit same tree annually
2. **Action**: Enter saved coordinates, map shows exact spot
3. **Result**: Consistency in inspection methodology

### Scenario 3: Team Coordination
1. **Goal**: Brief team on inspection zone
2. **Action**: Show preview map with 100m circle
3. **Result**: Everyone knows inspection perimeter

### Scenario 4: Risk Assessment
1. **Goal**: Understand geographic context
2. **Action**: Zoom out, see nearby features
3. **Result**: Better understand erosion/water patterns

---

## 💾 Data Persistence

### Form Data Saved When
- ✓ User clicks map (auto-save lat/long)
- ✓ User edits coordinate fields
- ✓ User fills other form fields
- ✓ **Note**: Only saved after clicking "Generate Assessment"

### Map State Remembered
- **During session**: Yes, map settings persist
- **After refresh**: No, settings reset
- **Between sessions**: No, stored in browser memory only

### Report Data Saved
- ✓ All 26 fields saved to backend
- ✓ GPS coordinates in DynamoDB
- ✓ Location data in report Markdown
- ✓ Assessment persists 1 year (configurable)

---

## 🔐 Privacy & Security

- ✓ All data encrypted in transit (HTTPS)
- ✓ Maps use OpenStreetMap (public data)
- ✓ No tracking cookies
- ✓ No personal data transmitted to mapping service
- ✓ GPS coordinates stored securely in AWS
- ✓ Assessment records encrypted at rest

---

## 📞 Get Help

### In-App Help
- Hover over labels for tooltips
- Check input hints below fields
- Blue info text explains what to enter

### Documentation
- Read `MAP_FEATURES.md` for detailed guide
- Check `SYSTEM_ARCHITECTURE_WITH_MAPS.md` for technical details
- Review `FINAL_DELIVERY_SUMMARY.md` for overview

### Technical Support
- Check browser console (F12 → Console)
- Verify CDN connectivity
- Test map in different browser
- Clear cache and reload

---

## 🎉 You're Ready!

**Your BakauRadar map is ready to use:**

1. ✅ Open website
2. ✅ Click on form map to set location
3. ✅ Fill inspection form
4. ✅ Click "Generate Assessment"
5. ✅ View preview map with zone
6. ✅ Download report

**Happy mapping!** 🌍

---

## 📋 Checklists

### Before You Start
- [ ] Internet connection working
- [ ] Browser is up-to-date
- [ ] JavaScript is enabled
- [ ] No browser extensions blocking maps

### During Inspection
- [ ] Mangrove location entered
- [ ] GPS coordinates on map
- [ ] Plot zone specified
- [ ] All 26 fields filled
- [ ] Location verified on preview map

### After Assessment
- [ ] Report displays correctly
- [ ] Location map shows correct area
- [ ] Export options working
- [ ] File saved successfully

---

## 🌟 Pro Tips

**Tip 1**: Double-click map to zoom in/out  
**Tip 2**: Right-click map for context menu  
**Tip 3**: Use + and - buttons on map for precise zoom  
**Tip 4**: Mobile users: Use landscape mode for bigger map  
**Tip 5**: Type coordinates precisely: 3.3298 not 3.33  
**Tip 6**: Preview map shows final assessment zone  
**Tip 7**: 100m circle helps define inspection area  
**Tip 8**: GPS accuracy field helps with QA  

---

## 🚀 Next Steps

1. **Explore**: Try clicking different locations on map
2. **Test**: Fill sample data and generate assessment
3. **Review**: Check preview map for accuracy
4. **Export**: Download report as Markdown or PDF
5. **Share**: Send assessment link to team

---

**BakauRadar Maps - Ready to Use** ✅

*Last Updated: 2026-12-06*  
*Status: Production Ready*
