import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { COLORS } from '../theme/colors';

export default function BrandLogo({ dark = true, size = 'md', showTagline = false }) {
  const isLg = size === 'lg';
  const boxSize = isLg ? 44 : 36;
  const svgSize = isLg ? 26 : 22;

  return (
    <View style={styles.row}>
      <View
        style={[
          styles.iconBox,
          {
            width: boxSize,
            height: boxSize,
            borderRadius: isLg ? 14 : 11,
          },
        ]}
      >
        <Svg width={svgSize} height={svgSize} viewBox="0 0 36 36" fill="none">
          <Path
            d="M8 10L18 27L28 10"
            stroke="#FFFFFF"
            strokeWidth="3.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Circle cx="18" cy="10" r="3.2" fill="#F97316" />
        </Svg>
      </View>

      <View>
        <Text
          style={[
            styles.wordmark,
            isLg && styles.wordmarkLg,
            { color: dark ? COLORS.white : COLORS.brand900 },
          ]}
        >
          Vetri<Text style={{ color: COLORS.accent500 }}>360</Text>
        </Text>
        {showTagline ? (
          <Text
            style={[
              styles.tagline,
              { color: dark ? 'rgba(224,231,255,0.8)' : COLORS.textMuted },
            ]}
          >
            STUDENT PORTAL
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  iconBox: {
    backgroundColor: COLORS.brand800,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  wordmark: { fontSize: 19, fontWeight: '800', letterSpacing: -0.3 },
  wordmarkLg: { fontSize: 24 },
  tagline: { fontSize: 9, fontWeight: '800', letterSpacing: 1.2, marginTop: 1 },
});
