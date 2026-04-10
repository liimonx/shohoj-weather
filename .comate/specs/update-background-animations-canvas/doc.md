# Update Background Animations and Canvas Size - Specification

## Requirement Overview
The user wants to update the background animations and canvas size in the Shohoj Weather application. Currently, the weather animations use a fixed canvas with 200px height positioned at the top of the screen.

## Current Implementation Analysis

### Current Canvas Configuration:
- **Canvas Height**: Fixed to `200px`
- **Canvas Width**: Matches `window.innerWidth`
- **Positioning**: Fixed at top of screen (top: 0, left: 0)
- **Coverage**: Only covers top 200px of viewport
- **Implementation Location**: `src/hooks/useWeatherAnimation.ts` lines 35-37 and 126-127

### Current Animation Systems:
- Particle effects (rain, snow, hail, wind, stars)
- Atmospheric effects (clouds, fog, lightning)
- Both systems share the same canvas dimensions

## Proposed Changes

### Option 1: Full-Screen Canvas
- Make canvas cover entire viewport for immersive experience
- Update height from `200px` to `100vh` (100% of viewport height)
- Maintain existing positioning (fixed, top/left aligned)

### Option 2: Configurable Canvas Size
- Add props to `WeatherAnimation` component for customizable height
- Default to full-screen (100vh) but allow configuration
- Maintain backward compatibility

### Option 3: Dynamic Animation Coverage
- Scale animation effects based on viewport size
- Potentially add more animation types for different weather conditions

## Technical Approach

### Implementation Steps:
1. **Update Canvas Dimensions** in `useWeatherAnimation.ts`
   - Change hardcoded `height: 200` to `Math.min(window.innerHeight, 100vh)`
   - Update both particle and atmosphere canvas configurations

2. **Update WeatherAnimation Component**
   - Modify the container div styles for full-screen coverage
   - Update canvas elements to match new dimensions

3. **Animation System Adaptations**
   - Ensure existing animation systems scale appropriately
   - Test different weather conditions with new canvas size

## Affected Files

1. **`src/hooks/useWeatherAnimation.ts`** (MODIFY)
   - Lines 35-37: Particle system canvas dimensions
   - Lines 126-127: Atmospheric effects canvas dimensions

2. **`src/components/organisms/WeatherAnimation.tsx`** (MODIFY)
   - Line 55: Container div height
   - Lines 62, 74: Canvas element sizes

## Implementation Details

### Canvas Size Updates:
```typescript
// Current
const width = window.innerWidth;
const height = 200;

// Proposed
const width = window.innerWidth;
const height = window.innerHeight; // or Math.min(window.innerHeight, 100vh)
```

### Component Updates:
```tsx
// Current
style={{ top: 0, left: 0, width: '100%', height: '200px' }}

// Proposed  
style={{ top: 0, left: 0, width: '100%', height: '100vh' }}
```

## Boundary Conditions and Exception Handling

### Responsive Considerations:
- Handle mobile vs desktop viewport differences
- Ensure animation performance on large screens
- Test canvas resizing on window resize events

### Performance Considerations:
- Monitor GPU memory usage with larger canvas
- Consider fallback for slow devices
- Maintain reduced motion support

### Browser Compatibility:
- Ensure `vh` units work correctly across browsers
- Test mobile viewport height calculations

## Expected Outcomes

1. **Improved Visual Experience**: Full-screen background animations
2. **Better Immersion**: Animations cover entire viewport
3. **Maintained Performance**: No degradation in animation quality
4. **Backward Compatibility**: Existing weather conditions work as before

## Testing Strategy

1. Test different weather conditions (rain, snow, clouds, clear)
2. Test on various screen sizes (mobile, tablet, desktop)
3. Verify reduced motion preference still respected
4. Check animation performance on different devices