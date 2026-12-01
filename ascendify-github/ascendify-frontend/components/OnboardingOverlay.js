import { useState, useEffect, useRef } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  Animated, Dimensions,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import colors, { fonts } from '../constants/colors';
import { useLanguage } from '../context/LanguageContext';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function OnboardingOverlay({ screenKey, steps, onFinish, ready = true }) {
  const { language }             = useLanguage();
  const [visible,     setVisible]     = useState(false);
  const [cardReady,   setCardReady]   = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const fadeAnim  = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    if (!ready) return;
    const timer = setTimeout(() => checkIfSeen(), 300);
    return () => clearTimeout(timer);
  }, [ready]);

  const checkIfSeen = async () => {
  try {
    const seen = await AsyncStorage.getItem(`onboarding_${screenKey}`);
    if (!seen) {
      setCardReady(true);
      setVisible(true);
      requestAnimationFrame(() => {
        Animated.parallel([
          Animated.timing(fadeAnim,  { toValue: 1, duration: 800, useNativeDriver: true }),
          Animated.timing(slideAnim, { toValue: 0, duration: 800, useNativeDriver: true }),
        ]).start();
      });
    }
  } catch (e) {}
};

  const markAsSeen = async () => {
    try {
      await AsyncStorage.setItem(`onboarding_${screenKey}`, 'true');
    } catch (e) {}
  };

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      Animated.sequence([
        Animated.timing(slideAnim, { toValue: -20, duration: 150, useNativeDriver: true }),
        Animated.timing(slideAnim, { toValue: 0,   duration: 200, useNativeDriver: true }),
      ]).start();
      setCurrentStep(prev => prev + 1);
    } else {
      handleFinish();
    }
  };

  const handleFinish = () => {
    Animated.parallel([
      Animated.timing(fadeAnim,  { toValue: 0,  duration: 300, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 30, duration: 300, useNativeDriver: true }),
    ]).start(() => {
      setVisible(false);
      markAsSeen();
      if (onFinish) onFinish();
    });
  };

  if (!cardReady || !visible) return null;

  const step        = steps[currentStep];
  const isLast      = currentStep === steps.length - 1;
  const title       = language === 'el' && step?.titleEl       ? step.titleEl       : step?.title;
  const description = language === 'el' && step?.descriptionEl ? step.descriptionEl : step?.description;
  const skipLabel   = language === 'el' ? 'Παράλειψη'    : 'Skip';
  const nextLabel   = language === 'el' ? 'Επόμενο'      : 'Next';
  const finishLabel = language === 'el' ? 'Ξεκινάμε! 🚀' : "Let's Go! 🚀";

  return (
    <Animated.View style={[styles.overlay, { opacity: fadeAnim }]}>
      <TouchableOpacity
        style={styles.skipBtn}
        onPress={handleFinish}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <Text style={styles.skipText}>{skipLabel}</Text>
      </TouchableOpacity>

      <Animated.View style={[
        styles.card,
        step?.position === 'top'    && styles.cardTop,
        step?.position === 'center' && styles.cardCenter,
        step?.position === 'bottom' && styles.cardBottom,
        { transform: [{ translateY: slideAnim }] }
      ]}>
        <View style={[styles.iconContainer, { backgroundColor: step?.color + '22' }]}>
          {step?.library === 'mci'
            ? <MaterialCommunityIcons name={step?.icon} size={32} color={step?.color}/>
            : <Ionicons name={step?.icon} size={32} color={step?.color}/>
          }
        </View>

        <Text style={styles.title}>{title}</Text>
        <Text style={styles.description}>{description}</Text>

        <View style={styles.dotsRow}>
          {steps.map((_, i) => (
            <View key={i} style={[styles.dot, i === currentStep && styles.dotActive]}/>
          ))}
        </View>

        <View style={styles.btnRow}>
          <TouchableOpacity
            style={styles.nextBtn}
            onPress={handleNext}
            activeOpacity={0.8}
          >
            <Text style={styles.nextBtnText}>{isLast ? finishLabel : nextLabel}</Text>
            {!isLast && <Ionicons name="arrow-forward" size={16} color={colors.textPrimary}/>}
          </TouchableOpacity>
        </View>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay:       {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: '#000000cc',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
    elevation: 9999,
  },
  skipBtn:       { position: 'absolute', top: 60, right: 20, padding: 8 },
  skipText:      { fontSize: 14, fontFamily: fonts.bodySemi, color: colors.textSecondary },
  card:          { backgroundColor: colors.card, borderRadius: 24, padding: 28, marginHorizontal: 24, alignItems: 'center', gap: 14, borderWidth: 1, borderColor: colors.border, width: SCREEN_WIDTH - 48 },
  cardTop:       { position: 'absolute', top: 120 },
  cardCenter:    {},
  cardBottom:    { position: 'absolute', bottom: 120 },
  iconContainer: { width: 72, height: 72, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  title:         { fontSize: 20, fontFamily: fonts.title, color: colors.textPrimary, textAlign: 'center' },
  description:   { fontSize: 14, fontFamily: fonts.body, color: colors.textSecondary, textAlign: 'center', lineHeight: 22 },
  dotsRow:       { flexDirection: 'row', gap: 8, marginTop: 4 },
  dot:           { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.border },
  dotActive:     { backgroundColor: colors.accent, width: 20 },
  btnRow:        { width: '100%' },
  nextBtn:       { backgroundColor: colors.accent, borderRadius: 14, padding: 14, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 8 },
  nextBtnText:   { fontSize: 15, fontFamily: fonts.bodySemi, color: colors.textPrimary },
});