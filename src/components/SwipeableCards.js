// src/components/SwipeableCards.js
import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  useAnimatedGestureHandler,
  withSpring,
  withTiming,
  runOnJS,
  interpolate,
  Extrapolate,
  withSequence,
} from 'react-native-reanimated';
import {PanGestureHandler} from 'react-native-gesture-handler';
import LinearGradient from 'react-native-linear-gradient';

const {width: screenWidth, height: screenHeight} = Dimensions.get('window');
const CARD_WIDTH = screenWidth * 0.85;
const CARD_HEIGHT = screenHeight * 0.65;
const SWIPE_THRESHOLD = screenWidth * 0.3;

// Sample card data
const cardData = [
  {
    id: 1,
    title: 'Amazing Experience',
    subtitle: 'Discover something new',
    colors: ['#ff9a9e', '#fecfef'],
    emoji: '🌟',
  },
  {
    id: 2,
    title: 'Creative Journey',
    subtitle: 'Unleash your imagination',
    colors: ['#a18cd1', '#fbc2eb'],
    emoji: '🎨',
  },
  {
    id: 3,
    title: 'Adventure Awaits',
    subtitle: 'Explore the unknown',
    colors: ['#fad0c4', '#ffd1ff'],
    emoji: '🚀',
  },
  {
    id: 4,
    title: 'Ocean Dreams',
    subtitle: 'Dive into tranquility',
    colors: ['#a8edea', '#fed6e3'],
    emoji: '🌊',
  },
  {
    id: 5,
    title: 'Mountain High',
    subtitle: 'Reach new heights',
    colors: ['#d299c2', '#fef9d7'],
    emoji: '⛰️',
  },
];

export const SwipeableCards = ({navigation}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [likedCards, setLikedCards] = useState([]);
  const [passedCards, setPassedCards] = useState([]);

  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const rotate = useSharedValue(0);
  const scale = useSharedValue(1);

  const handleSwipeComplete = (direction) => {
    const currentCard = cardData[currentIndex];
    
    if (direction === 'right') {
      setLikedCards(prev => [...prev, currentCard]);
    } else {
      setPassedCards(prev => [...prev, currentCard]);
    }
    
    setCurrentIndex(prev => prev + 1);
    
    // Reset values for next card
    translateX.value = 0;
    translateY.value = 0;
    rotate.value = 0;
    scale.value = 1;
  };

  const gestureHandler = useAnimatedGestureHandler({
    onStart: () => {
      scale.value = withSpring(1.05);
    },
    onActive: (event) => {
      translateX.value = event.translationX;
      translateY.value = event.translationY * 0.3; // Reduced vertical movement
      rotate.value = interpolate(
        event.translationX,
        [-screenWidth, screenWidth],
        [-30, 30],
        Extrapolate.CLAMP
      );
    },
    onEnd: (event) => {
      const velocityX = event.velocityX;
      const shouldSwipeRight = 
        event.translationX > SWIPE_THRESHOLD || velocityX > 1000;
      const shouldSwipeLeft = 
        event.translationX < -SWIPE_THRESHOLD || velocityX < -1000;

      scale.value = withSpring(1);

      if (shouldSwipeRight) {
        // Swipe right (like)
        translateX.value = withTiming(
          screenWidth + CARD_WIDTH,
          {duration: 300},
          () => runOnJS(handleSwipeComplete)('right')
        );
        rotate.value = withTiming(30, {duration: 300});
      } else if (shouldSwipeLeft) {
        // Swipe left (pass)
        translateX.value = withTiming(
          -(screenWidth + CARD_WIDTH),
          {duration: 300},
          () => runOnJS(handleSwipeComplete)('left')
        );
        rotate.value = withTiming(-30, {duration: 300});
      } else {
        // Snap back to center
        translateX.value = withSpring(0);
        translateY.value = withSpring(0);
        rotate.value = withSpring(0);
      }
    },
  });

  const topCardAnimatedStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      Math.abs(translateX.value),
      [0, SWIPE_THRESHOLD],
      [1, 0.8],
      Extrapolate.CLAMP
    );

    return {
      transform: [
        {translateX: translateX.value},
        {translateY: translateY.value},
        {rotate: `${rotate.value}deg`},
        {scale: scale.value},
      ],
      opacity,
    };
  });

  const renderActionIndicator = (type) => {
    const isLike = type === 'like';
    const animatedStyle = useAnimatedStyle(() => {
      const condition = isLike 
        ? translateX.value > 50 
        : translateX.value < -50;
      
      const opacity = condition ? 
        interpolate(
          Math.abs(translateX.value),
          [50, SWIPE_THRESHOLD],
          [0.3, 1],
          Extrapolate.CLAMP
        ) : 0;

      const scale = condition ? 
        interpolate(
          Math.abs(translateX.value),
          [50, SWIPE_THRESHOLD],
          [0.8, 1.2],
          Extrapolate.CLAMP
        ) : 0.8;

      return {
        opacity,
        transform: [{scale}],
      };
    });

    return (
      <Animated.View 
        style={[
          styles.actionIndicator,
          isLike ? styles.likeIndicator : styles.passIndicator,
          animatedStyle,
        ]}
      >
        <Text style={styles.actionText}>
          {isLike ? '❤️' : '✕'}
        </Text>
      </Animated.View>
    );
  };

  const renderCard = (card, index) => {
    if (!card) return null;

    const isTop = index === currentIndex;
    const isNext = index === currentIndex + 1;
    
    if (!isTop && !isNext) return null;

    const animatedStyle = useAnimatedStyle(() => {
      if (isTop) {
        return {};
      } else {
        // Next card animation
        const progress = Math.abs(translateX.value) / SWIPE_THRESHOLD;
        const nextScale = interpolate(
          progress,
          [0, 1],
          [0.95, 1],
          Extrapolate.CLAMP
        );
        const nextTranslateY = interpolate(
          progress,
          [0, 1],
          [20, 0],
          Extrapolate.CLAMP
        );

        return {
          transform: [
            {scale: nextScale},
            {translateY: nextTranslateY},
          ],
        };
      }
    });

    return (
      <Animated.View
        key={card.id}
        style={[
          styles.card,
          animatedStyle,
          isTop ? topCardAnimatedStyle : {},
          {zIndex: isTop ? 10 : 5}
        ]}
      >
        <LinearGradient
          colors={card.colors}
          start={{x: 0, y: 0}}
          end={{x: 1, y: 1}}
          style={styles.cardGradient}
        >
          <View style={styles.cardContent}>
            <Text style={styles.cardEmoji}>{card.emoji}</Text>
            <Text style={styles.cardTitle}>{card.title}</Text>
            <Text style={styles.cardSubtitle}>{card.subtitle}</Text>
          </View>
        </LinearGradient>
        
        {isTop && (
          <>
            {renderActionIndicator('like')}
            {renderActionIndicator('pass')}
          </>
        )}
      </Animated.View>
    );
  };

  if (currentIndex >= cardData.length) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" />
        <View style={styles.endScreen}>
          <Text style={styles.endTitle}>All Done! 🎉</Text>
          <Text style={styles.endSubtitle}>
            You liked {likedCards.length} cards
          </Text>
          <TouchableOpacity
            style={styles.resetButton}
            onPress={() => {
              setCurrentIndex(0);
              setLikedCards([]);
              setPassedCards([]);
            }}
          >
            <Text style={styles.resetButtonText}>Start Over</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backButtonText}>Back to Dashboard</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backBtnText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Swipe Cards</Text>
        <Text style={styles.counter}>
          {currentIndex + 1} / {cardData.length}
        </Text>
      </View>

      {/* Cards Container */}
      <View style={styles.cardsContainer}>
        {cardData.map((card, index) => renderCard(card, index))}
        
        {/* Top card with gesture handler */}
        <PanGestureHandler onGestureEvent={gestureHandler}>
          <Animated.View style={styles.gestureOverlay} />
        </PanGestureHandler>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        <TouchableOpacity
          style={[styles.actionButton, styles.passButton]}
          onPress={() => {
            translateX.value = withTiming(
              -(screenWidth + CARD_WIDTH),
              {duration: 300},
              () => runOnJS(handleSwipeComplete)('left')
            );
            rotate.value = withTiming(-30, {duration: 300});
          }}
        >
          <Text style={styles.actionButtonText}>✕</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, styles.likeButton]}
          onPress={() => {
            translateX.value = withTiming(
              screenWidth + CARD_WIDTH,
              {duration: 300},
              () => runOnJS(handleSwipeComplete)('right')
            );
            rotate.value = withTiming(30, {duration: 300});
          }}
        >
          <Text style={styles.actionButtonText}>❤️</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: StatusBar.currentHeight + 10,
    paddingBottom: 20,
  },
  backBtn: {
    padding: 10,
  },
  backBtnText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '600',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  counter: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  cardsContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    position: 'absolute',
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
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
    flex: 1,
    borderRadius: 20,
  },
  cardContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
  },
  cardEmoji: {
    fontSize: 80,
    marginBottom: 30,
  },
  cardTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
    marginBottom: 10,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: {width: 0, height: 2},
    textShadowRadius: 4,
  },
  cardSubtitle: {
    fontSize: 18,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    fontWeight: '300',
  },
  gestureOverlay: {
    position: 'absolute',
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    zIndex: 20,
  },
  actionIndicator: {
    position: 'absolute',
    top: 30,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 25,
    borderWidth: 3,
  },
  likeIndicator: {
    right: 30,
    borderColor: '#4CAF50',
    backgroundColor: 'rgba(76, 175, 80, 0.1)',
  },
  passIndicator: {
    left: 30,
    borderColor: '#f44336',
    backgroundColor: 'rgba(244, 67, 54, 0.1)',
  },
  actionText: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 50,
    gap: 60,
  },
  actionButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  passButton: {
    backgroundColor: '#f44336',
  },
  likeButton: {
    backgroundColor: '#4CAF50',
  },
  actionButtonText: {
    fontSize: 24,
    color: 'white',
  },
  endScreen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  endTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
    textAlign: 'center',
  },
  endSubtitle: {
    fontSize: 18,
    color: '#666',
    marginBottom: 40,
    textAlign: 'center',
  },
  resetButton: {
    backgroundColor: '#667eea',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 25,
    marginBottom: 20,
    shadowColor: '#667eea',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  resetButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
  backButton: {
    paddingHorizontal: 30,
    paddingVertical: 15,
  },
  backButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: '500',
  },
});