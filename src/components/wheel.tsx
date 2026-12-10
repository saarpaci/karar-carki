import { StyleSheet, Text, View } from 'react-native';
import Animated, { type SharedValue, useAnimatedStyle } from 'react-native-reanimated';
import Svg, { Circle, G, Path, Text as SvgText } from 'react-native-svg';

import { theme } from '@/theme';

export type WheelItem = {
  name: string;
  emoji?: string;
};

type Props = {
  items: WheelItem[];
  size: number;
  rotation: SharedValue<number>;
};

const RING = 22; // width of the static outer ring with the lights
const LIGHTS = 18;

// A point on a circle, measured clockwise from 12 o'clock.
function polar(c: number, r: number, deg: number) {
  const rad = (deg * Math.PI) / 180;
  return { x: c + r * Math.sin(rad), y: c - r * Math.cos(rad) };
}

function slicePath(c: number, r: number, from: number, to: number) {
  const a = polar(c, r, from);
  const b = polar(c, r, to);
  const large = to - from > 180 ? 1 : 0;
  return `M ${c} ${c} L ${a.x} ${a.y} A ${r} ${r} 0 ${large} 1 ${b.x} ${b.y} Z`;
}

export function Wheel({ items, size, rotation }: Props) {
  const c = size / 2;
  const r = c - RING; // radius of the spinning disc
  const step = 360 / items.length;
  const nameSize = Math.max(11, Math.round(size / 26));
  const emojiSize = Math.round(size / 13);

  const spinStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  return (
    <View style={{ width: size, height: size }}>
      {/* Static outer ring with little lights */}
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle cx={c} cy={c} r={c} fill={theme.ring} />
        <Circle cx={c} cy={c} r={c - 3} fill="none" stroke={theme.ringEdge} strokeWidth={2} />
        {Array.from({ length: LIGHTS }, (_, i) => {
          const p = polar(c, c - RING / 2, (360 / LIGHTS) * i);
          return (
            <Circle
              key={i}
              cx={p.x}
              cy={p.y}
              r={4}
              fill={i % 2 === 0 ? theme.lightOn : theme.lightOff}
            />
          );
        })}
      </Svg>

      {/* The spinning disc */}
      <Animated.View style={[StyleSheet.absoluteFill, spinStyle]}>
        <Svg width={size} height={size}>
          {items.map((item, i) => {
            const from = i * step;
            const mid = from + step / 2;
            const label = polar(c, r * (item.emoji ? 0.5 : 0.58), mid);
            const icon = polar(c, r * 0.82, mid);
            // Keep names readable: on the left half, flip them so they never sit upside down.
            const textAngle = mid > 180 ? mid + 90 : mid - 90;
            // Long names shrink a little, and past 12 letters they are cut short (the result card shows them whole).
            const text = item.name.length > 12 ? `${item.name.slice(0, 11)}…` : item.name;
            const fit = text.length > 9 ? 9 / text.length : 1;
            return (
              <G key={`${i}-${item.name}`}>
                <Path
                  d={slicePath(c, r, from, from + step)}
                  fill={theme.slices[i % theme.slices.length]}
                  stroke={theme.sliceDivider}
                  strokeWidth={2}
                />
                <SvgText
                  x={label.x}
                  y={label.y}
                  fill={theme.sliceText}
                  fontSize={Math.round(nameSize * Math.max(fit, 0.75))}
                  fontWeight="700"
                  fontFamily={theme.fontBold}
                  textAnchor="middle"
                  alignmentBaseline="middle"
                  transform={`rotate(${textAngle} ${label.x} ${label.y})`}>
                  {text}
                </SvgText>
                {item.emoji ? (
                  <SvgText
                    x={icon.x}
                    y={icon.y}
                    fontSize={emojiSize}
                    textAnchor="middle"
                    alignmentBaseline="middle"
                    transform={`rotate(${mid} ${icon.x} ${icon.y})`}>
                    {item.emoji}
                  </SvgText>
                ) : null}
              </G>
            );
          })}
        </Svg>
      </Animated.View>

      {/* Hub in the middle */}
      <View
        style={[
          styles.hub,
          {
            width: r * 0.36,
            height: r * 0.36,
            borderRadius: r * 0.18,
            left: c - r * 0.18,
            top: c - r * 0.18,
          },
        ]}>
        <Text style={{ fontSize: r * 0.16 }}>🍽️</Text>
      </View>

      {/* Pointer at 12 o'clock */}
      <View style={[styles.pointerWrap, { left: c - 18 }]}>
        <Svg width={36} height={44}>
          <Path
            d="M 4 6 Q 18 -2 32 6 L 20 40 Q 18 44 16 40 Z"
            fill={theme.pointer}
            stroke={theme.ring}
            strokeWidth={3}
          />
        </Svg>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hub: {
    position: 'absolute',
    backgroundColor: theme.hub,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: theme.ring,
    boxShadow: '0 4px 12px rgba(0,0,0,0.35)',
  },
  pointerWrap: {
    position: 'absolute',
    top: -10,
    filter: 'drop-shadow(0 3px 4px rgba(0,0,0,0.4))',
  },
});
