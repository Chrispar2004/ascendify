import { useEffect, useRef } from 'react';
import { Animated, Easing, View, Text, StyleSheet } from 'react-native';

const avatarImages = {
  male:           require('../assets/avatars/male.png'),
  male_levelup:   require('../assets/avatars/male_levelup.png'),
  female:         require('../assets/avatars/female.png'),
  female_levelup: require('../assets/avatars/female_levelup.png'),
};

function LevelUpEffect({ visible, level }) {
  const textOpacity = useRef(new Animated.Value(0)).current;
  const textY       = useRef(new Animated.Value(-20)).current;

  useEffect(() => {
    if (!visible) {
      textOpacity.setValue(0);
      textY.setValue(-20);
      return;
    }
    Animated.parallel([
      Animated.timing(textOpacity, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.timing(textY,       { toValue: 0, duration: 400, useNativeDriver: true }),
    ]).start();
  }, [visible]);

  if (!visible) return null;

  return (
    <Animated.View
      style={[styles.levelUpTextContainer, { opacity: textOpacity, transform: [{ translateY: textY }] }]}
      pointerEvents="none"
    >
      <Text style={styles.levelUpText}>LEVEL UP!</Text>
      <Text style={styles.levelUpSubtext}>Level {level}</Text>
    </Animated.View>
  );
}

export default function AnimatedAvatar({
  gender      = 'male',
  size        = 280,
  showLevelUp = false,
  showThumbs  = false,
  level       = 1,
}) {
  const floatAnim     = useRef(new Animated.Value(0)).current;
  const breatheAnim   = useRef(new Animated.Value(1)).current;
  const bounceScale   = useRef(new Animated.Value(1)).current;
  const normalOpacity = useRef(new Animated.Value(gender === 'male' && showThumbs ? 0 : 1)).current;
  const thumbsOpacity = useRef(new Animated.Value(gender === 'male' && showThumbs ? 1 : 0)).current;

  // Floating
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, { toValue: 1, duration: 2000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(floatAnim, { toValue: 0, duration: 2000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    ).start();
  }, []);

  // Breathing
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(breatheAnim, { toValue: 1.04, duration: 3000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(breatheAnim, { toValue: 1,    duration: 3000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    ).start();
  }, []);

  // showThumbs — bounce + crossfade
  useEffect(() => {
    if (showThumbs) {
      Animated.sequence([
        Animated.spring(bounceScale, { toValue: 1.12, friction: 3, tension: 100, useNativeDriver: true }),
        Animated.spring(bounceScale, { toValue: 1,    friction: 4,               useNativeDriver: true }),
      ]).start();
      Animated.parallel([
        Animated.timing(normalOpacity, { toValue: 0, duration: 300, useNativeDriver: true }),
        Animated.timing(thumbsOpacity, { toValue: 1, duration: 300, useNativeDriver: true }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(normalOpacity, { toValue: 1, duration: 300, useNativeDriver: true }),
        Animated.timing(thumbsOpacity, { toValue: 0, duration: 300, useNativeDriver: true }),
      ]).start();
    }
  }, [showThumbs, gender]);

  // Level up — bounce + crossfade
  useEffect(() => {
    if (!showLevelUp) {
      Animated.parallel([
        Animated.timing(normalOpacity, { toValue: 1, duration: 300, useNativeDriver: true }),
        Animated.timing(thumbsOpacity, { toValue: 0, duration: 300, useNativeDriver: true }),
      ]).start();
      return;
    }
    Animated.sequence([
      Animated.spring(bounceScale, { toValue: 1.15, friction: 3, tension: 100, useNativeDriver: true }),
      Animated.spring(bounceScale, { toValue: 1,    friction: 4,               useNativeDriver: true }),
    ]).start();
    Animated.parallel([
      Animated.timing(normalOpacity, { toValue: 0, duration: 300, useNativeDriver: true }),
      Animated.timing(thumbsOpacity, { toValue: 1, duration: 300, useNativeDriver: true }),
    ]).start();
  }, [showLevelUp]);

  const floatY = floatAnim.interpolate({
    inputRange:  [0, 1],
    outputRange: [0, -10],
  });

  const avatarStyle = {
    width:     size * 0.85,
    height:    size * 1.2,
    transform: [
      { translateY: floatY },
      { scale: Animated.multiply(breatheAnim, bounceScale) },
    ],
  };

  return (
    <View style={[styles.container, { width: size, height: size * 1.3 }]}>

      <LevelUpEffect visible={showLevelUp} level={level}/>

      <Animated.Image
        source={avatarImages[gender]}
        style={[avatarStyle, { opacity: normalOpacity, position: 'absolute' }]}
        resizeMode="contain"
      />

      <Animated.Image
        source={avatarImages[`${gender}_levelup`]}
        style={[avatarStyle, { opacity: thumbsOpacity, position: 'absolute' }]}
        resizeMode="contain"
      />

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems:     'center',
    justifyContent: 'center',
    position:       'relative',
  },
  levelUpTextContainer: {
    position:   'absolute',
    top:        -60,
    alignSelf:  'center',
    alignItems: 'center',
    zIndex:     10,
  },
  levelUpText: {
    fontSize:         28,
    fontWeight:       '900',
    color:            '#f0e68c',
    textShadowColor:  '#7c3aed',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 15,
    letterSpacing:    3,
  },
  levelUpSubtext: {
    fontSize:   16,
    fontWeight: '700',
    color:      '#ffffff',
    marginTop:  2,
  },
});