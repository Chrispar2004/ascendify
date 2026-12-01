import { useEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';
import Svg, { Circle, Ellipse, Rect, Path, G } from 'react-native-svg';

const skinTones = {
  light:  '#fde8d0',
  yellow: '#f5c842',
  brown:  '#c68642',
  dark:   '#6b3a2a',
  red:    '#e8a090',
  black:  '#3d1f0f',
};

const hairColors = {
  black:  '#1a1a1a',
  blonde: '#f5d06e',
  brown:  '#6b3a2a',
  red:    '#c0392b',
  gray:   '#9ca3af',
  white:  '#f0f0f0',
};

const clothingColors = {
  black:  '#1a1a1a',
  white:  '#f0f0f0',
  blue:   '#3b82f6',
  red:    '#ef4444',
  green:  '#10b981',
  yellow: '#f59e0b',
};

export default function AvatarSVG({
  size          = 200,
  skinTone      = 'light',
  hairColor     = 'black',
  hair          = 'short',
  clothing      = 'shirt',
  clothingColor = 'black',
}) {
  const floatAnim = useRef(new Animated.Value(0)).current;
  const blinkAnim = useRef(new Animated.Value(1)).current;

  // Floating animation
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue:         1,
          duration:        2500,
          easing:          Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue:         0,
          duration:        2500,
          easing:          Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  // Blinking animation
  useEffect(() => {
    const blink = () => {
      Animated.sequence([
        Animated.timing(blinkAnim, { toValue: 0.05, duration: 80, useNativeDriver: true }),
        Animated.timing(blinkAnim, { toValue: 1,    duration: 80, useNativeDriver: true }),
      ]).start(() => setTimeout(blink, 2000 + Math.random() * 2000));
    };
    const t = setTimeout(blink, 1500);
    return () => clearTimeout(t);
  }, []);

  const floatY = floatAnim.interpolate({
    inputRange:  [0, 1],
    outputRange: [0, -8],
  });

  const skin    = skinTones[skinTone]           || skinTones.light;
  const hairCol = hairColors[hairColor]         || hairColors.black;
  const clothes = clothingColors[clothingColor] || clothingColors.black;

  // Hair styles
  const renderHair = () => {
    switch (hair) {
      case 'short':
        return (
          <G>
            <Ellipse cx="100" cy="54" rx="33" ry="22" fill={hairCol} />
            <Rect x="67" y="60" width="66" height="12" fill={hairCol} />
          </G>
        );
      case 'long':
        return (
          <G>
            <Ellipse cx="100" cy="54" rx="33" ry="22" fill={hairCol} />
            <Rect x="67" y="60" width="66" height="12" fill={hairCol} />
            <Rect x="67" y="68" width="13" height="55" rx="6" fill={hairCol} />
            <Rect x="120" y="68" width="13" height="55" rx="6" fill={hairCol} />
          </G>
        );
      case 'bun':
        return (
          <G>
            <Ellipse cx="100" cy="54" rx="33" ry="22" fill={hairCol} />
            <Rect x="67" y="60" width="66" height="12" fill={hairCol} />
            <Circle cx="100" cy="38" r="13" fill={hairCol} />
          </G>
        );
      case 'afro':
        return <Circle cx="100" cy="58" r="42" fill={hairCol} />;
      case 'bob':
        return (
          <G>
            <Ellipse cx="100" cy="62" rx="35" ry="28" fill={hairCol} />
            <Rect x="65" y="66" width="70" height="10" fill={hairCol} />
          </G>
        );
      default:
        return null;
    }
  };

  // Clothing styles
  const renderClothing = () => {
    switch (clothing) {
      case 'shirt':
      case 'dressShirt':
        return (
          <G>
            <Path d="M 62 152 Q 62 138 100 138 Q 138 138 138 152 L 145 210 L 55 210 Z" fill={clothes} />
            <Path d="M 80 138 L 65 158 L 62 152" fill={clothes} />
            <Path d="M 120 138 L 135 158 L 138 152" fill={clothes} />
            <Path d="M 89 138 L 100 154 L 111 138" fill={skin} />
          </G>
        );
      case 'vneck':
        return (
          <G>
            <Path d="M 62 152 Q 62 138 100 138 Q 138 138 138 152 L 145 210 L 55 210 Z" fill={clothes} />
            <Path d="M 80 138 L 65 158 L 62 152" fill={clothes} />
            <Path d="M 120 138 L 135 158 L 138 152" fill={clothes} />
            <Path d="M 86 138 L 100 162 L 114 138" fill={skin} />
          </G>
        );
      case 'tankTop':
        return (
          <G>
            <Path d="M 74 152 Q 74 138 100 138 Q 126 138 126 152 L 132 210 L 68 210 Z" fill={clothes} />
          </G>
        );
      case 'dress':
        return (
          <G>
            <Path d="M 74 138 Q 100 148 126 138 L 152 210 L 48 210 Z" fill={clothes} />
            <Rect x="83" y="128" width="34" height="18" rx="4" fill={clothes} />
          </G>
        );
      default:
        return null;
    }
  };

  return (
    <Animated.View style={{
      width:     size,
      height:    size * 1.2,
      transform: [{ translateY: floatY }],
    }}>
      <Svg width={size} height={size * 1.2} viewBox="0 0 200 240">

        {/* Shadow */}
        <Ellipse cx="100" cy="235" rx="38" ry="5" fill="#00000044" />

        {/* === LEGS === */}
        <Rect x="76"  y="195" width="22" height="48" rx="11" fill={skin} />
        <Rect x="102" y="195" width="22" height="48" rx="11" fill={skin} />

        {/* === SHOES === */}
        <Ellipse cx="87"  cy="240" rx="16" ry="7" fill="#1a1a1a" />
        <Ellipse cx="113" cy="240" rx="16" ry="7" fill="#1a1a1a" />

        {/* === CLOTHING === */}
        {renderClothing()}

        {/* === ARMS === */}
        <Path d="M 70 148 Q 50 172 55 192" stroke={skin} strokeWidth="17" fill="none" strokeLinecap="round" />
        <Path d="M 130 148 Q 150 172 145 192" stroke={skin} strokeWidth="17" fill="none" strokeLinecap="round" />

        {/* === HANDS === */}
        <Circle cx="55"  cy="194" r="10" fill={skin} />
        <Circle cx="145" cy="194" r="10" fill={skin} />

        {/* === NECK === */}
        <Rect x="89" y="120" width="22" height="22" rx="9" fill={skin} />

        {/* === HEAD === */}
        <Ellipse cx="100" cy="92" rx="35" ry="40" fill={skin} />

        {/* === EARS === */}
        <Ellipse cx="65"  cy="92" rx="7" ry="10" fill={skin} />
        <Ellipse cx="135" cy="92" rx="7" ry="10" fill={skin} />

        {/* === HAIR === */}
        {renderHair()}

        {/* === EYES (white) === */}
        <Ellipse cx="88"  cy="90" rx="8" ry="8" fill="#ffffff" />
        <Ellipse cx="112" cy="90" rx="8" ry="8" fill="#ffffff" />

        {/* === PUPILS === */}
        <Animated.View style={{
          position:  'absolute',
          transform: [{ scaleY: blinkAnim }],
        }}>
          <Svg width={size} height={size * 1.2} viewBox="0 0 200 240" style={{ position: 'absolute', top: 0, left: 0 }}>
            <Circle cx="89"  cy="91" r="5" fill="#1a1a1a" />
            <Circle cx="113" cy="91" r="5" fill="#1a1a1a" />
            <Circle cx="91"  cy="89" r="2" fill="#ffffff" />
            <Circle cx="115" cy="89" r="2" fill="#ffffff" />
          </Svg>
        </Animated.View>

        {/* === EYEBROWS === */}
        <Path d="M 80 78 Q 88 74 96 78"  stroke={hairCol} strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <Path d="M 104 78 Q 112 74 120 78" stroke={hairCol} strokeWidth="2.5" fill="none" strokeLinecap="round" />

        {/* === NOSE === */}
        <Path d="M 100 97 Q 96 106 100 108 Q 104 106 100 97"
          stroke={skinTone === 'light' ? '#d4956a' : '#8b4513'}
          strokeWidth="1.5" fill="none" strokeLinecap="round" />

        {/* === MOUTH === */}
        <Path d="M 89 114 Q 100 122 111 114"
          stroke="#c0392b" strokeWidth="2.5" fill="none" strokeLinecap="round" />

      </Svg>
    </Animated.View>
  );
}