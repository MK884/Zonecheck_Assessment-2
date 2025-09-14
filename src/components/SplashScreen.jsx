// src/components/SplashScreen.js
import React, {useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  StatusBar,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  withSequence,
  withDelay,
  runOnJS,
  interpolate,
  Extrapolate,
} from 'react-native-reanimated';
import LinearGradient from 'react-native-linear-gradient';

const {width, height} = Dimensions.get('window');

const SplashScreen = ({navigation}) => {
  // Animated values
  const logoScale = useSharedValue(0);
  const logoOpacity = useSharedValue(0);
  const logoRotation = useSharedValue(0);
  const titleTranslateY = useSharedValue(50);
  const titleOpacity = useSharedValue(0);
  const progressWidth = useSharedValue(0);
  const screenOpacity = useSharedValue(1);
  const backgroundScale = useSharedValue(1);
  const particlesOpacity = useSharedValue(0);

  const navigateToDashboard = () => {
    navigation.replace('Dashboard');
  };

  useEffect(() => {
    // Start animation sequence
    startSplashAnimation();
  }, []);

  const startSplashAnimation = () => {
    // Logo entrance animation
    logoScale.value = withSpring(1, {
      damping: 15,
      stiffness: 150,
      mass: 1,
    });
    
    logoOpacity.value = withTiming(1, {duration: 800});
    
    logoRotation.value = withSequence(
      withTiming(360, {duration: 1000}),
      withTiming(0, {duration: 500})
    );

    // Title animation (delayed)
    titleTranslateY.value = withDelay(600, withSpring(0, {
      damping: 12,
      stiffness: 100,
    }));
    
    titleOpacity.value = withDelay(600, withTiming(1, {duration: 600}));

    // Progress bar animation
    progressWidth.value = withDelay(1200, withTiming(1, {duration: 2000}));

    // Particles animation
    particlesOpacity.value = withDelay(800, withTiming(1, {duration: 1000}));

    // Background scale animation
    backgroundScale.value = withDelay(2000, withTiming(1.1, {duration: 1000}));

    // Exit animation
    screenOpacity.value = withDelay(3500, 
      withTiming(0, {duration: 800}, () => {
        runOnJS(navigateToDashboard)();
      })
    );
  };

  // Animated styles
  const logoAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        {scale: logoScale.value},
        {rotate: `${logoRotation.value}deg`},
      ],
      opacity: logoOpacity.value,
    };
  });

  const titleAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{translateY: titleTranslateY.value}],
      opacity: titleOpacity.value,
    };
  });

  const progressAnimatedStyle = useAnimatedStyle(() => {
    const width = interpolate(
      progressWidth.value,
      [0, 1],
      [0, 200],
      Extrapolate.CLAMP
    );
    
    return {
      width,
    };
  });

  const screenAnimatedStyle = useAnimatedStyle(() => {
    return {
      opacity: screenOpacity.value,
    };
  });

  const backgroundAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{scale: backgroundScale.value}],
    };
  });

  const particlesAnimatedStyle = useAnimatedStyle(() => {
    return {
      opacity: particlesOpacity.value,
    };
  });

  // Render floating particles
  const renderParticles = () => {
    const particles = [];
    for (let i = 0; i < 6; i++) {
      particles.push(
        <Animated.View
          key={i}
          style={[
            styles.particle,
            particlesAnimatedStyle,
            {
              left: Math.random() * width,
              top: Math.random() * height,
              animationDelay: `${Math.random() * 2}s`,
            },
          ]}
        />
      );
    }
    return particles;
  };

  return (
    <Animated.View style={[styles.container, screenAnimatedStyle]}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      
      {/* Animated background gradient */}
      <Animated.View style={[styles.backgroundGradient, backgroundAnimatedStyle]}>
        <LinearGradient
          colors={['#667eea', '#764ba2', '#f093fb']}
          start={{x: 0, y: 0}}
          end={{x: 1, y: 1}}
          style={styles.gradient}
        />
      </Animated.View>

      {/* Floating particles */}
      <View style={styles.particlesContainer}>
        {renderParticles()}
      </View>

      {/* Main content */}
      <View style={styles.content}>
        {/* Logo */}
        <Animated.View style={[styles.logoContainer, logoAnimatedStyle]}>
          <View style={styles.logo}>
            <Text style={styles.logoText}>A</Text>
          </View>
        </Animated.View>

        {/* Title */}
        <Animated.View style={titleAnimatedStyle}>
          <Text style={styles.title}>Animation App</Text>
          <Text style={styles.subtitle}>Beautiful Interactions</Text>
        </Animated.View>

        {/* Progress bar */}
        <View style={styles.progressContainer}>
          <View style={styles.progressBackground}>
            <Animated.View style={[styles.progressBar, progressAnimatedStyle]} />
          </View>
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </View>

      {/* Bottom decoration */}
      <Animated.View style={[styles.bottomDecoration, particlesAnimatedStyle]}>
        <View style={styles.decorationCircle} />
        <View style={[styles.decorationCircle, styles.decorationCircle2]} />
      </Animated.View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#667eea',
  },
  backgroundGradient: {
    ...StyleSheet.absoluteFillObject,
  },
  gradient: {
    flex: 1,
  },
  particlesContainer: {
    ...StyleSheet.absoluteFillObject,
  },
  particle: {
    position: 'absolute',
    width: 4,
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
    borderRadius: 2,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  logoContainer: {
    marginBottom: 40,
  },
  logo: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
  },
  logoText: {
    fontSize: 48,
    fontWeight: 'bold',
    color: 'white',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
    marginBottom: 8,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: {width: 0, height: 2},
    textShadowRadius: 4,
  },
  subtitle: {
    fontSize: 18,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    fontWeight: '300',
  },
  progressContainer: {
    marginTop: 60,
    alignItems: 'center',
  },
  progressBackground: {
    width: 200,
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: 'white',
    borderRadius: 2,
    shadowColor: 'white',
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 0.8,
    shadowRadius: 4,
    elevation: 4,
  },
  loadingText: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 16,
    marginTop: 16,
    fontWeight: '300',
  },
  bottomDecoration: {
    position: 'absolute',
    bottom: -50,
    right: -50,
  },
  decorationCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  decorationCircle2: {
    position: 'absolute',
    top: 20,
    left: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
  },
});

export default SplashScreen;