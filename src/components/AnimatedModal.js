// src/components/AnimatedModal.js
import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  TouchableWithoutFeedback,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withSequence,
  runOnJS,
  interpolate,
  Extrapolate,
} from 'react-native-reanimated';
import LinearGradient from 'react-native-linear-gradient';

const {width: screenWidth, height: screenHeight} = Dimensions.get('window');

const AnimatedModal = ({visible, onClose, title, children, type = 'default'}) => {
  const [isVisible, setIsVisible] = useState(visible);
  
  // Animation values
  const backdropOpacity = useSharedValue(0);
  const modalScale = useSharedValue(0.3);
  const modalOpacity = useSharedValue(0);
  const modalTranslateY = useSharedValue(-50);
  const buttonScale = useSharedValue(1);

  useEffect(() => {
    if (visible) {
      setIsVisible(true);
      showModal();
    } else {
      hideModal();
    }
  }, [visible]);

  const showModal = () => {
    // Backdrop animation
    backdropOpacity.value = withTiming(1, {duration: 300});
    
    // Modal entrance animation
    modalScale.value = withSequence(
      withSpring(1.05, {damping: 15, stiffness: 300}),
      withSpring(1, {damping: 20, stiffness: 400})
    );
    
    modalOpacity.value = withTiming(1, {duration: 400});
    modalTranslateY.value = withSpring(0, {damping: 20, stiffness: 300});
  };

  const hideModal = () => {
    backdropOpacity.value = withTiming(0, {duration: 200});
    modalScale.value = withTiming(0.8, {duration: 200});
    modalOpacity.value = withTiming(0, {duration: 200}, () => {
      runOnJS(setIsVisible)(false);
    });
    modalTranslateY.value = withTiming(30, {duration: 200});
  };

  const handleClose = () => {
    hideModal();
    setTimeout(() => onClose(), 250);
  };

  const backdropAnimatedStyle = useAnimatedStyle(() => {
    return {
      opacity: backdropOpacity.value,
    };
  });

  const modalAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        {scale: modalScale.value},
        {translateY: modalTranslateY.value},
      ],
      opacity: modalOpacity.value,
    };
  });

  const buttonAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{scale: buttonScale.value}],
    };
  });

  const handleButtonPressIn = () => {
    buttonScale.value = withSpring(0.95);
  };

  const handleButtonPressOut = () => {
    buttonScale.value = withSpring(1);
  };

  if (!isVisible) return null;

  const getModalStyle = () => {
    switch (type) {
      case 'success':
        return {
          colors: ['#4CAF50', '#45a049'],
          emoji: '✅',
        };
      case 'error':
        return {
          colors: ['#f44336', '#d32f2f'],
          emoji: '❌',
        };
      case 'info':
        return {
          colors: ['#2196F3', '#1976D2'],
          emoji: 'ℹ️',
        };
      default:
        return {
          colors: ['#667eea', '#764ba2'],
          emoji: '📱',
        };
    }
  };

  const modalStyle = getModalStyle();

  return (
    <View style={styles.overlay}>
      {/* Backdrop */}
      <TouchableWithoutFeedback onPress={handleClose}>
        <Animated.View style={[styles.backdrop, backdropAnimatedStyle]} />
      </TouchableWithoutFeedback>

      {/* Modal */}
      <Animated.View style={[styles.modal, modalAnimatedStyle]}>
        <LinearGradient
          colors={modalStyle.colors}
          start={{x: 0, y: 0}}
          end={{x: 1, y: 1}}
          style={styles.modalGradient}
        >
          {/* Header */}
          <View style={styles.modalHeader}>
            <Text style={styles.modalEmoji}>{modalStyle.emoji}</Text>
            <Text style={styles.modalTitle}>{title}</Text>
            
            <TouchableOpacity
              style={styles.closeButton}
              onPress={handleClose}
              onPressIn={handleButtonPressIn}
              onPressOut={handleButtonPressOut}
            >
              <Text style={styles.closeButtonText}>×</Text>
            </TouchableOpacity>
          </View>

          {/* Content */}
          <View style={styles.modalContent}>
            {children}
          </View>

          {/* Footer */}
          <View style={styles.modalFooter}>
            <Animated.View style={buttonAnimatedStyle}>
              <TouchableOpacity
                style={styles.actionButton}
                onPress={handleClose}
                onPressIn={handleButtonPressIn}
                onPressOut={handleButtonPressOut}
              >
                <Text style={styles.actionButtonText}>Got it!</Text>
              </TouchableOpacity>
            </Animated.View>
          </View>
        </LinearGradient>
      </Animated.View>
    </View>
  );
};

// Modal trigger button component
const ModalTrigger = ({onPress, title, type = 'default', children}) => {
  const scale = useSharedValue(1);
  const [showModal, setShowModal] = useState(false);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{scale: scale.value}],
    };
  });

  const handlePressIn = () => {
    scale.value = withSpring(0.95);
  };

  const handlePressOut = () => {
    scale.value = withSpring(1);
  };

  const handlePress = () => {
    setShowModal(true);
    onPress && onPress();
  };

  const getButtonStyle = () => {
    switch (type) {
      case 'success':
        return ['#4CAF50', '#45a049'];
      case 'error':
        return ['#f44336', '#d32f2f'];
      case 'info':
        return ['#2196F3', '#1976D2'];
      default:
        return ['#667eea', '#764ba2'];
    }
  };

  return (
    <>
      <Animated.View style={animatedStyle}>
        <TouchableOpacity
          onPress={handlePress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          style={styles.triggerButton}
        >
          <LinearGradient
            colors={getButtonStyle()}
            start={{x: 0, y: 0}}
            end={{x: 1, y: 0}}
            style={styles.triggerGradient}
          >
            <Text style={styles.triggerButtonText}>{title}</Text>
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>

      <AnimatedModal
        visible={showModal}
        onClose={() => setShowModal(false)}
        title={title}
        type={type}
      >
        {children}
      </AnimatedModal>
    </>
  );
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modal: {
    width: screenWidth * 0.85,
    maxWidth: 400,
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 20,
    },
    shadowOpacity: 0.25,
    shadowRadius: 25,
    elevation: 25,
    // Ensure modal is centered
    alignSelf: 'center',
  },
  modalGradient: {
    minHeight: 200,
    // Remove any flex properties that might interfere
  },
  modalHeader: {
    alignItems: 'center',
    paddingTop: 30,
    paddingHorizontal: 20,
    paddingBottom: 20,
    position: 'relative',
  },
  modalEmoji: {
    fontSize: 40,
    marginBottom: 15,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: {width: 0, height: 2},
    textShadowRadius: 4,
  },
  closeButton: {
    position: 'absolute',
    top: 15,
    right: 15,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
  modalContent: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    minHeight: 60,
    // Remove conflicting styles - this was causing the centering issue
  },
  modalFooter: {
    paddingHorizontal: 20,
    paddingBottom: 30,
    paddingTop: 20,
    alignItems: 'center',
  },
  actionButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  actionButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  triggerButton: {
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  triggerGradient: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  triggerButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  // Additional style for content text
  modalContentText: {
    color: 'white',
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: {width: 0, height: 1},
    textShadowRadius: 2,
  },
});

export {AnimatedModal, ModalTrigger};