import { useEffect, useRef } from 'react';
import { Animated, View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import colors, { fonts } from '../constants/colors';

export default function ToastNotification({ visible, type, title, description, icon, iconColor, onHide }) {
  const translateY = useRef(new Animated.Value(-100)).current;
  const opacity    = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) return;

    Animated.parallel([
      Animated.timing(translateY, { toValue: 0,    duration: 400, useNativeDriver: true }),
      Animated.timing(opacity,    { toValue: 1,    duration: 400, useNativeDriver: true }),
    ]).start();

    const timer = setTimeout(() => {
      Animated.parallel([
        Animated.timing(translateY, { toValue: -100, duration: 300, useNativeDriver: true }),
        Animated.timing(opacity,    { toValue: 0,    duration: 300, useNativeDriver: true }),
      ]).start(() => {
        translateY.setValue(-100);
        opacity.setValue(0);
        if (onHide) onHide();
      });
    }, 3000);

    return () => clearTimeout(timer);
  }, [visible]);

  if (!visible) return null;

  const headerLabel = type === 'badge'
    ? '🛡️ New Badge Unlocked!'
    : '🏆 Achievement Unlocked!';

  return (
    <Animated.View style={[
      styles.container,
      { transform: [{ translateY }], opacity }
    ]}>
      <Text style={styles.header}>{headerLabel}</Text>
      <View style={styles.row}>
        <View style={[styles.iconBg, { backgroundColor: (iconColor || colors.accent) + '33' }]}>
          <Ionicons name={icon || 'shield'} size={24} color={iconColor || colors.accent}/>
        </View>
        <View style={styles.info}>
          <Text style={styles.title}>{title}</Text>
          {description ? <Text style={styles.description}>{description}</Text> : null}
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container:   { position: 'absolute', top: 60, left: 16, right: 16, backgroundColor: colors.card, borderRadius: 16, padding: 14, borderWidth: 1, borderColor: colors.accent + '66', zIndex: 999, elevation: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8 },
  header:      { fontSize: 12, fontFamily: fonts.bodySemi, color: colors.accent, marginBottom: 8, letterSpacing: 1 },
  row:         { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconBg:      { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  info:        { flex: 1, gap: 2 },
  title:       { fontSize: 15, fontFamily: fonts.bodySemi, color: colors.textPrimary },
  description: { fontSize: 12, fontFamily: fonts.body, color: colors.textSecondary },
});