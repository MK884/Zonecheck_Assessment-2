// src/components/Dashboard.js
import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Dimensions,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withSequence,
  withDelay,
  interpolate,
  Extrapolate,
  runOnJS,
} from 'react-native-reanimated';
import LinearGradient from 'react-native-linear-gradient';
import {ModalTrigger} from './AnimatedModal';

const {width: screenWidth, height: screenHeight} = Dimensions.get('window');

export const Dashboard = ({navigation}) => {
  const [currentTime, setCurrentTime] = useState(new Date());

  // Animation values
  const headerOpacity = useSharedValue(0);
  const headerTranslateY = useSharedValue(-50);
  const cardOpacity = useSharedValue(0);
  const cardScale = useSharedValue(0.8);
  const statsOpacity = useSharedValue(0);
  const statsTranslateX = useSharedValue(30);
  const floatingElementRotation = useSharedValue(0);

  useEffect(() => {
    startEntranceAnimation();
    startFloatingAnimation();
    
    // Update time every minute
    const timeInterval = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);

    return () => clearInterval(timeInterval);
  }, []);

  const startEntranceAnimation = () => {
    // Header animation
    headerOpacity.value = withDelay(200, withTiming(1, {duration: 800}));
    headerTranslateY.value = withDelay(200, withSpring(0, {damping: 15}));

    // Cards animation (staggered)
    cardOpacity.value = withDelay(600, withTiming(1, {duration: 800}));
    cardScale.value = withDelay(600, withSpring(1, {damping: 12, stiffness: 100}));

    // Stats animation
    statsOpacity.value = withDelay(1000, withTiming(1, {duration: 600}));
    statsTranslateX.value = withDelay(1000, withSpring(0, {damping: 15}));
  };

  const startFloatingAnimation = () => {
    const animate = () => {
      floatingElementRotation.value = withSequence(
        withTiming(360, {duration: 20000}),
        withTiming(0, {duration: 0})
      );
      setTimeout(animate, 20000);
    };
    animate();
  };

  // Animated styles
  const headerAnimatedStyle = useAnimatedStyle(() => {
    return {
      opacity: headerOpacity.value,
      transform: [{translateY: headerTranslateY.value}],
    };
  });

  const cardAnimatedStyle = useAnimatedStyle(() => {
    return {
      opacity: cardOpacity.value,
      transform: [{scale: cardScale.value}],
    };
  });

  const statsAnimatedStyle = useAnimatedStyle(() => {
    return {
      opacity: statsOpacity.value,
      transform: [{translateX: statsTranslateX.value}],
    };
  });

  const floatingAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{rotate: `${floatingElementRotation.value}deg`}],
    };
  });

  const formatTime = (date) => {
    return date.toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'});
  };

  const formatDate = (date) => {
    return date.toLocaleDateString([], {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const AnimatedCard = ({children, delay = 0, colors, onPress}) => {
    const scale = useSharedValue(1);
    const opacity = useSharedValue(0);
    const translateY = useSharedValue(20);

    useEffect(() => {
      opacity.value = withDelay(delay, withTiming(1, {duration: 600}));
      translateY.value = withDelay(delay, withSpring(0, {damping: 15}));
    }, []);

    const animatedStyle = useAnimatedStyle(() => {
      return {
        opacity: opacity.value,
        transform: [
          {scale: scale.value},
          {translateY: translateY.value},
        ],
      };
    });

    const handlePressIn = () => {
      scale.value = withSpring(0.95);
    };

    const handlePressOut = () => {
      scale.value = withSpring(1);
    };

    return (
      <Animated.View style={animatedStyle}>
        <TouchableOpacity
          style={styles.card}
          onPress={onPress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          activeOpacity={0.9}
        >
          <LinearGradient
            colors={colors}
            start={{x: 0, y: 0}}
            end={{x: 1, y: 1}}
            style={styles.cardGradient}
          >
            {children}
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  const StatCard = ({title, value, icon, delay = 0}) => {
    const animatedStyle = useAnimatedStyle(() => {
      return {
        opacity: statsOpacity.value,
        transform: [{translateX: statsTranslateX.value}],
      };
    });

    return (
      <Animated.View style={[styles.statCard, animatedStyle]}>
        <Text style={styles.statIcon}>{icon}</Text>
        <Text style={styles.statValue}>{value}</Text>
        <Text style={styles.statTitle}>{title}</Text>
      </Animated.View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      
      {/* Background gradient */}
      <LinearGradient
        colors={['#667eea', '#764ba2']}
        style={styles.backgroundGradient}
      />

      {/* Floating background elements */}
      <Animated.View style={[styles.floatingElement1, floatingAnimatedStyle]}>
        <View style={styles.floatingCircle} />
      </Animated.View>
      <View style={styles.floatingElement2}>
        <View style={[styles.floatingCircle, styles.floatingCircle2]} />
      </View>

      <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <Animated.View style={[styles.header, headerAnimatedStyle]}>
          <View style={styles.timeContainer}>
            <Text style={styles.timeText}>{formatTime(currentTime)}</Text>
            <Text style={styles.dateText}>{formatDate(currentTime)}</Text>
          </View>
          <Text style={styles.welcomeText}>Welcome back! 👋</Text>
        </Animated.View>

        {/* Stats Cards */}
        <View style={styles.statsContainer}>
          <StatCard title="Projects" value="12" icon="📱" delay={1200} />
          <StatCard title="Completed" value="8" icon="✅" delay={1400} />
          <StatCard title="In Progress" value="4" icon="⚡" delay={1600} />
        </View>

        {/* Feature Cards */}
        <View style={styles.cardsContainer}>
          <AnimatedCard
            delay={800}
            colors={['#ff9a9e', '#fecfef']}
            onPress={() => navigation.navigate('SwipeCards')}
          >
            <Text style={styles.cardEmoji}>📱</Text>
            <Text style={styles.cardTitle}>Swipeable Cards</Text>
            <Text style={styles.cardSubtitle}>
              Tinder-like card stack with smooth gestures
            </Text>
          </AnimatedCard>

          <AnimatedCard
            delay={1000}
            colors={['#a8edea', '#fed6e3']}
          >
            <Text style={styles.cardEmoji}>🎨</Text>
            <Text style={styles.cardTitle}>Modal Animations</Text>
            <Text style={styles.cardSubtitle}>
              Smooth scale and opacity transitions
            </Text>
            <View style={styles.modalButtons}>
              <ModalTrigger
                title="Success Modal"
                type="success"
              >
                <Text style={styles.modalContent}>
                  This is a success modal with beautiful animations! 
                  The modal scales in smoothly and has a lovely gradient background.
                </Text>
              </ModalTrigger>
              
              {/* <View style={styles.modalButtonSpacer} /> */}
              
              <ModalTrigger
                title="Info Modal"
                type="info"
              >
                <Text style={styles.modalContent}>
                  This modal demonstrates smooth transitions with React Native Reanimated.
                  Notice the scale animation and backdrop fade effects.
                </Text>
              </ModalTrigger>
            </View>
          </AnimatedCard>
        </View>

        {/* Bottom padding */}
        <View style={styles.bottomPadding} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backgroundGradient: {
    ...StyleSheet.absoluteFillObject,
  },
  floatingElement1: {
    position: 'absolute',
    top: 100,
    right: -50,
    zIndex: 1,
  },
  floatingElement2: {
    position: 'absolute',
    bottom: 200,
    left: -30,
    zIndex: 1,
  },
  floatingCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  floatingCircle2: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  scrollContainer: {
    flex: 1,
    zIndex: 2,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: StatusBar.currentHeight + 20,
    paddingBottom: 30,
  },
  timeContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  timeText: {
    fontSize: 48,
    fontWeight: '300',
    color: 'white',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: {width: 0, height: 2},
    textShadowRadius: 4,
  },
  dateText: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    fontWeight: '300',
  },
  welcomeText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: {width: 0, height: 2},
    textShadowRadius: 4,
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 30,
    gap: 15,
  },
  statCard: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 15,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  statIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 4,
  },
  statTitle: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
  },
  cardsContainer: {
    paddingHorizontal: 20,
    gap: 20,
  },
  card: {
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 15,
  },
  cardGradient: {
    borderRadius: 20,
    padding: 25,
    minHeight: 150,
  },
  cardEmoji: {
    fontSize: 40,
    marginBottom: 15,
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 8,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: {width: 0, height: 1},
    textShadowRadius: 2,
  },
  cardSubtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
    lineHeight: 22,
    marginBottom: 15,
  },
  modalButtons: {
    flexDirection: 'row',
    marginTop: 10,
    gap:8
  },
  modalButtonSpacer: {
    width: 10,
  },
  modalContent: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'center',
  },
  performanceIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  performanceDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#4CAF50',
    marginRight: 8,
  },
  performanceText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
  },
  techStack: {
    flexDirection: 'row',
    marginTop: 10,
    gap: 8,
  },
  techTag: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  techTagText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '500',
  },
  bottomPadding: {
    height: 50,
  },
});