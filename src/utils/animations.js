// src/utils/animations.js
import {
  withTiming,
  withSpring,
  withSequence,
  withDelay,
  withRepeat,
  Easing,
  runOnJS,
  interpolate,
  Extrapolate,
} from 'react-native-reanimated';

// ==================== TIMING CONFIGURATIONS ====================

export const timingConfig = {
  fast: { duration: 200 },
  normal: { duration: 400 },
  slow: { duration: 800 },
  smooth: { duration: 600, easing: Easing.bezier(0.25, 0.1, 0.25, 1) },
  easeOut: { duration: 400, easing: Easing.out(Easing.exp) },
  easeIn: { duration: 400, easing: Easing.in(Easing.exp) },
  bounce: { duration: 600, easing: Easing.bounce },
};

export const springConfig = {
  gentle: { damping: 15, stiffness: 150, mass: 1 },
  bouncy: { damping: 10, stiffness: 200, mass: 0.8 },
  stiff: { damping: 20, stiffness: 300, mass: 1 },
  wobbly: { damping: 8, stiffness: 100, mass: 1 },
  slow: { damping: 20, stiffness: 80, mass: 1.2 },
  fast: { damping: 25, stiffness: 400, mass: 0.6 },
};

// ==================== ENTRANCE ANIMATIONS ====================

export const entranceAnimations = {
  // Fade in from transparent
  fadeIn: (sharedValue, config = timingConfig.normal) => {
    'worklet';
    return withTiming(1, config);
  },

  // Scale up from small
  scaleIn: (sharedValue, config = springConfig.gentle) => {
    'worklet';
    return withSpring(1, config);
  },

  // Slide in from bottom
  slideInUp: (sharedValue, config = springConfig.gentle) => {
    'worklet';
    return withSpring(0, config);
  },

  // Slide in from right
  slideInRight: (sharedValue, config = springConfig.gentle) => {
    'worklet';
    return withSpring(0, config);
  },

  // Bounce in effect
  bounceIn: (sharedValue) => {
    'worklet';
    return withSequence(
      withSpring(1.1, springConfig.fast),
      withSpring(0.95, springConfig.fast),
      withSpring(1, springConfig.gentle)
    );
  },

  // Elastic entrance
  elasticIn: (sharedValue) => {
    'worklet';
    return withSequence(
      withSpring(1.2, { damping: 8, stiffness: 300 }),
      withSpring(0.9, { damping: 12, stiffness: 200 }),
      withSpring(1, springConfig.gentle)
    );
  },

  // Rotate in
  rotateIn: (sharedValue, degrees = 360) => {
    'worklet';
    return withTiming(degrees, timingConfig.smooth);
  },
};

// ==================== EXIT ANIMATIONS ====================

export const exitAnimations = {
  // Fade out to transparent
  fadeOut: (sharedValue, config = timingConfig.fast, callback) => {
    'worklet';
    return withTiming(0, config, callback);
  },

  // Scale down to small
  scaleOut: (sharedValue, config = timingConfig.fast, callback) => {
    'worklet';
    return withTiming(0.8, config, callback);
  },

  // Slide out to bottom
  slideOutDown: (sharedValue, distance = 100, callback) => {
    'worklet';
    return withTiming(distance, timingConfig.fast, callback);
  },

  // Slide out to left
  slideOutLeft: (sharedValue, distance = -300, callback) => {
    'worklet';
    return withTiming(distance, timingConfig.fast, callback);
  },

  // Slide out to right
  slideOutRight: (sharedValue, distance = 300, callback) => {
    'worklet';
    return withTiming(distance, timingConfig.fast, callback);
  },
};

// ==================== GESTURE ANIMATIONS ====================

export const gestureAnimations = {
  // Spring back to original position
  snapBack: (sharedValue, config = springConfig.gentle) => {
    'worklet';
    return withSpring(0, config);
  },

  // Smooth swipe animation
  swipeAnimation: (sharedValue, targetValue, callback) => {
    'worklet';
    return withTiming(targetValue, timingConfig.normal, callback);
  },

  // Rubber band effect for over-scroll
  rubberBand: (sharedValue, maxStretch = 50) => {
    'worklet';
    const clampedValue = Math.max(-maxStretch, Math.min(maxStretch, sharedValue.value));
    return withSpring(clampedValue * 0.3, springConfig.stiff);
  },

  // Momentum scroll effect
  momentum: (sharedValue, velocity, bounds = { min: 0, max: 100 }) => {
    'worklet';
    const deceleration = 0.95;
    const targetValue = sharedValue.value + (velocity * deceleration);
    const clampedValue = Math.max(bounds.min, Math.min(bounds.max, targetValue));
    return withSpring(clampedValue, springConfig.gentle);
  },
};

// ==================== LOADING ANIMATIONS ====================

export const loadingAnimations = {
  // Pulsing effect
  pulse: (sharedValue) => {
    'worklet';
    return withRepeat(
      withSequence(
        withTiming(1.1, timingConfig.normal),
        withTiming(1, timingConfig.normal)
      ),
      -1,
      true
    );
  },

  // Breathing effect
  breathe: (sharedValue) => {
    'worklet';
    return withRepeat(
      withSequence(
        withTiming(1.05, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 1500, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );
  },

  // Rotation loading
  spin: (sharedValue) => {
    'worklet';
    return withRepeat(
      withTiming(360, { duration: 1000, easing: Easing.linear }),
      -1,
      false
    );
  },

  // Shimmer effect value
  shimmer: (sharedValue) => {
    'worklet';
    return withRepeat(
      withSequence(
        withTiming(-1, { duration: 0 }),
        withTiming(1, { duration: 1500, easing: Easing.linear })
      ),
      -1,
      false
    );
  },

  // Progress bar fill
  progressFill: (sharedValue, targetProgress, duration = 2000) => {
    'worklet';
    return withTiming(targetProgress, { 
      duration,
      easing: Easing.bezier(0.25, 0.1, 0.25, 1)
    });
  },
};

// ==================== STAGGER ANIMATIONS ====================

export const staggerAnimations = {
  // Staggered entrance for multiple elements
  staggeredEntrance: (sharedValues, delay = 100, animation = 'fadeIn') => {
    'worklet';
    sharedValues.forEach((value, index) => {
      const staggerDelay = index * delay;
      switch (animation) {
        case 'fadeIn':
          value.opacity = withDelay(staggerDelay, withTiming(1, timingConfig.normal));
          break;
        case 'slideUp':
          value.translateY = withDelay(staggerDelay, withSpring(0, springConfig.gentle));
          break;
        case 'scaleIn':
          value.scale = withDelay(staggerDelay, withSpring(1, springConfig.gentle));
          break;
      }
    });
  },

  // Wave effect for multiple elements
  waveEffect: (sharedValues, duration = 1000) => {
    'worklet';
    sharedValues.forEach((value, index) => {
      const phaseShift = (index / sharedValues.length) * Math.PI * 2;
      value.value = withRepeat(
        withTiming(
          Math.sin(phaseShift), 
          { duration, easing: Easing.linear }
        ),
        -1,
        true
      );
    });
  },
};

// ==================== INTERPOLATION HELPERS ====================

export const interpolationHelpers = {
  // Scale interpolation
  scaleInterpolate: (inputValue, inputRange, outputRange = [0.8, 1]) => {
    'worklet';
    return interpolate(
      inputValue,
      inputRange,
      outputRange,
      Extrapolate.CLAMP
    );
  },

  // Opacity interpolation
  opacityInterpolate: (inputValue, inputRange, outputRange = [0, 1]) => {
    'worklet';
    return interpolate(
      inputValue,
      inputRange,
      outputRange,
      Extrapolate.CLAMP
    );
  },

  // Rotation interpolation
  rotationInterpolate: (inputValue, inputRange, degrees = [-45, 45]) => {
    'worklet';
    return interpolate(
      inputValue,
      inputRange,
      degrees,
      Extrapolate.CLAMP
    );
  },

  // Color interpolation helper (for use with react-native-redash)
  colorInterpolate: (progress, colors) => {
    'worklet';
    // This would need react-native-redash for actual color interpolation
    // For now, returns progress for use with other interpolation methods
    return progress;
  },

  // Elastic interpolation
  elasticInterpolate: (progress, amplitude = 1, period = 0.3) => {
    'worklet';
    if (progress === 0 || progress === 1) return progress;
    const s = period / 4;
    return amplitude * Math.pow(2, -10 * progress) * 
           Math.sin((progress - s) * (2 * Math.PI) / period) + 1;
  },
};

// ==================== COMPLEX ANIMATION SEQUENCES ====================

export const complexAnimations = {
  // Card flip animation
  cardFlip: (frontOpacity, backOpacity, rotateY) => {
    'worklet';
    rotateY.value = withTiming(180, timingConfig.normal);
    frontOpacity.value = withTiming(0, { duration: 200 });
    backOpacity.value = withDelay(200, withTiming(1, { duration: 200 }));
  },

  // Modal entrance sequence
  modalEntrance: (backdrop, scale, opacity, translateY) => {
    'worklet';
    backdrop.value = withTiming(1, timingConfig.normal);
    scale.value = withSequence(
      withSpring(1.1, springConfig.fast),
      withSpring(1, springConfig.gentle)
    );
    opacity.value = withTiming(1, timingConfig.normal);
    translateY.value = withSpring(0, springConfig.gentle);
  },

  // Modal exit sequence
  modalExit: (backdrop, scale, opacity, translateY, callback) => {
    'worklet';
    backdrop.value = withTiming(0, timingConfig.fast);
    scale.value = withTiming(0.9, timingConfig.fast);
    opacity.value = withTiming(0, timingConfig.fast, callback);
    translateY.value = withTiming(20, timingConfig.fast);
  },

  // Splash screen sequence
  splashSequence: (logoScale, logoOpacity, titleY, progressWidth, screenOpacity, callback) => {
    'worklet';
    // Logo animation
    logoScale.value = withSpring(1, springConfig.bouncy);
    logoOpacity.value = withTiming(1, timingConfig.slow);
    
    // Title animation (delayed)
    titleY.value = withDelay(800, withSpring(0, springConfig.gentle));
    
    // Progress animation (delayed)
    progressWidth.value = withDelay(1200, withTiming(1, { duration: 2000 }));
    
    // Screen exit (delayed)
    screenOpacity.value = withDelay(3500, withTiming(0, timingConfig.slow, callback));
  },

  // Swipe card animation
  swipeCard: (translateX, translateY, rotate, scale, direction, callback) => {
    'worklet';
    const screenWidth = 400; // Approximate screen width
    const targetX = direction === 'right' ? screenWidth : -screenWidth;
    
    translateX.value = withTiming(targetX, timingConfig.normal, callback);
    rotate.value = withTiming(direction === 'right' ? 30 : -30, timingConfig.normal);
    scale.value = withTiming(0.8, timingConfig.normal);
  },
};

// ==================== ANIMATION PRESETS ====================

export const animationPresets = {
  // Button press feedback
  buttonPress: {
    pressIn: (scale) => {
      'worklet';
      scale.value = withSpring(0.95, springConfig.fast);
    },
    pressOut: (scale) => {
      'worklet';
      scale.value = withSpring(1, springConfig.fast);
    },
  },

  // List item entrance
  listItemEntrance: (opacity, translateY, delay = 0) => {
    'worklet';
    opacity.value = withDelay(delay, withTiming(1, timingConfig.normal));
    translateY.value = withDelay(delay, withSpring(0, springConfig.gentle));
  },

  // Tab bar animation
  tabBarAnimation: (scale, translateY, isActive) => {
    'worklet';
    if (isActive) {
      scale.value = withSpring(1.1, springConfig.gentle);
      translateY.value = withSpring(-2, springConfig.gentle);
    } else {
      scale.value = withSpring(1, springConfig.gentle);
      translateY.value = withSpring(0, springConfig.gentle);
    }
  },

  // Pull to refresh
  pullToRefresh: (translateY, opacity, threshold = 60) => {
    'worklet';
    const progress = Math.min(translateY.value / threshold, 1);
    opacity.value = progress;
    return progress >= 1;
  },
};

// ==================== UTILITY FUNCTIONS ====================

export const animationUtils = {
  // Create staggered delay
  createStaggeredDelay: (index, baseDelay = 100) => {
    return index * baseDelay;
  },

  // Clamp value between min and max
  clamp: (value, min, max) => {
    'worklet';
    return Math.min(Math.max(value, min), max);
  },

  // Convert degrees to radians
  toRadians: (degrees) => {
    'worklet';
    return degrees * (Math.PI / 180);
  },

  // Convert radians to degrees
  toDegrees: (radians) => {
    'worklet';
    return radians * (180 / Math.PI);
  },

  // Smooth step interpolation
  smoothStep: (edge0, edge1, x) => {
    'worklet';
    const t = animationUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
    return t * t * (3 - 2 * t);
  },

  // Ease in-out cubic
  easeInOutCubic: (t) => {
    'worklet';
    return t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1;
  },
};

// ==================== PERFORMANCE HELPERS ====================

export const performanceHelpers = {
  // Debounce animation triggers
  debounceAnimation: (func, delay = 100) => {
    let timeoutId;
    return (...args) => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => func.apply(null, args), delay);
    };
  },

  // Throttle animation updates
  throttleAnimation: (func, limit = 16) => { // ~60fps
    let inThrottle;
    return (...args) => {
      if (!inThrottle) {
        func.apply(null, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  },

  // Check if animation should run based on performance
  shouldAnimate: () => {
    'worklet';
    // In a real app, you might check device performance, battery level, etc.
    return true;
  },
};

// Export all animation utilities
export default {
  timingConfig,
  springConfig,
  entranceAnimations,
  exitAnimations,
  gestureAnimations,
  loadingAnimations,
  staggerAnimations,
  interpolationHelpers,
  complexAnimations,
  animationPresets,
  animationUtils,
  performanceHelpers,
};