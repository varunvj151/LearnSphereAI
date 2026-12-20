# AR Device & Browser Compatibility

| Environment | Status | Notes |
|---|---|---|
| Automated unit tests | **Tested (`ar.test.ts`, 7 tests)** | Registry, payload matching, marker SVG files, `object-cover` mapping, centroid/scale/roll pose math, EMA smoothing, tracking-loss expiry |
| Desktop Chrome / Edge (`localhost` or HTTPS) | **Supported (not yet manually camera-tested in this session)** | Requires webcam and allowed camera permission |
| Android Chrome (HTTPS) | **Target primary mobile environment (physical device test pending)** | Uses `facingMode: 'environment'` rear camera |
| iOS Safari (HTTPS) | **Expected compatible via `jsQR` + `playsInline` (physical device test pending)** | Requires explicit user tap to start camera |
| Insecure HTTP (non-localhost) | **Blocked by browser security** | Shows explicit fallback to 3D Human Heart Lab |
| Devices without camera / denied permission | **Graceful fallback** | Shows clear error message + button to open 3D Heart Lab |

*Note: Physical-device testing on Android Chrome is required before claiming verified universal mobile compatibility.*
