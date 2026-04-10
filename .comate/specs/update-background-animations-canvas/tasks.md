# Update Background Animations and Canvas Size - Tasks

## Overview
Update the canvas size from fixed 200px height to full-screen coverage (100vh) for immersive weather animations.

- [x] Task 1: Update canvas dimensions in useWeatherAnimation hook
    - 1.1: Modify particle system canvas dimensions in useWeatherAnimation
    - 1.2: Update atmospheric effects canvas dimensions in useAtmosphericEffects
    - 1.3: Ensure both systems use viewport height instead of fixed 200px

- [x] Task 2: Update WeatherAnimation component layout
    - 2.1: Change container div from fixed 200px height to 100vh
    - 2.2: Update canvas elements to use full viewport height
    - 2.3: Test positioning and overflow handling

- [x] Task 3: Test responsive behavior and performance
    - 3.1: Test animation rendering on different device sizes
    - 3.2: Verify animation performance with larger canvas
    - 3.3: Check mobile viewport height calculations
    - 3.4: Ensure reduced motion preference still works

- [x] Task 4: Test specific weather conditions
    - 4.1: Verify rain animation scales correctly on full screen
    - 4.2: Test snow animation fills entire canvas
    - 4.3: Check cloud/mist effects across full height
    - 4.4: Ensure clear/stars animation covers full background
