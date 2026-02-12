import React, { useEffect } from 'react';
import { View, Text, useColorScheme, Pressable } from 'react-native';
import { Svg, Rect, Text as SvgText, Defs, LinearGradient, Stop } from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  interpolate,
  Easing,
  runOnJS,
} from 'react-native-reanimated';
import * as AC from '@bacons/apple-colors';
import * as Haptics from 'expo-haptics';

const AnimatedRect = Animated.createAnimatedComponent(Rect);

interface ChartData {
  label: string;
  value: number;
  color?: string;
}

interface AnimatedChartProps {
  data: ChartData[];
  title?: string;
  height?: number;
  showValues?: boolean;
  animated?: boolean;
}

export default function AnimatedChart({
  data,
  title = "Chart",
  height = 300,
  showValues = true,
  animated = true,
}: AnimatedChartProps) {
  const colorScheme = useColorScheme();
  const maxValue = Math.max(...data.map(d => d.value));

  // Animation values for each bar
  const animatedValues = data.map(() => useSharedValue(0));
  const selectedIndex = useSharedValue(-1);

  useEffect(() => {
    if (animated) {
      animatedValues.forEach((value, index) => {
        value.value = withDelay(
          index * 150,
          withTiming(1, {
            duration: 800,
            easing: Easing.out(Easing.cubic),
          })
        );
      });
    } else {
      animatedValues.forEach(value => {
        value.value = 1;
      });
    }
  }, [animated]);

  const chartHeight = height - 80;
  const barWidth = 40;
  const barSpacing = 20;
  const chartWidth = data.length * (barWidth + barSpacing) - barSpacing + 40;

  const handleBarPress = (index: number) => {
    runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Light);
    selectedIndex.value = selectedIndex.value === index ? -1 : index;
  };

  return (
    <View style={{
      backgroundColor: colorScheme === 'dark' ? AC.secondarySystemBackground : AC.systemBackground,
      borderRadius: 16,
      borderCurve: 'continuous',
      padding: 20,
      margin: 16,
      shadowColor: AC.label,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: colorScheme === 'dark' ? 0.3 : 0.1,
      shadowRadius: 12,
    }}>
      {title && (
        <Text style={{
          fontSize: 22,
          fontWeight: '600',
          color: AC.label,
          marginBottom: 20,
          textAlign: 'center',
        }} selectable>
          {title}
        </Text>
      )}

      <View style={{ alignItems: 'center' }}>
        <Svg width={chartWidth} height={chartHeight + 40}>
          <Defs>
            {data.map((item, index) => (
              <LinearGradient
                key={`gradient-${index}`}
                id={`gradient-${index}`}
                x1="0%"
                y1="100%"
                x2="0%"
                y2="0%"
              >
                <Stop
                  offset="0%"
                  stopColor={item.color || AC.systemBlue}
                  stopOpacity={0.8}
                />
                <Stop
                  offset="100%"
                  stopColor={item.color || AC.systemBlue}
                  stopOpacity={1}
                />
              </LinearGradient>
            ))}
          </Defs>

          {data.map((item, index) => {
            const barHeight = (item.value / maxValue) * chartHeight;
            const x = index * (barWidth + barSpacing) + 20;
            const y = chartHeight - barHeight;

            return (
              <React.Fragment key={index}>
                <AnimatedRect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={barHeight}
                  fill={`url(#gradient-${index})`}
                  rx={8}
                  ry={8}
                  opacity={animatedValues[index]}
                  onPress={() => handleBarPress(index)}
                />

                {/* Bar Labels */}
                <SvgText
                  x={x + barWidth / 2}
                  y={chartHeight + 20}
                  fontSize={12}
                  fill={AC.secondaryLabel}
                  textAnchor="middle"
                  fontWeight="500"
                >
                  {item.label}
                </SvgText>

                {/* Value Labels */}
                {showValues && (
                  <SvgText
                    x={x + barWidth / 2}
                    y={y - 10}
                    fontSize={13}
                    fill={AC.label}
                    textAnchor="middle"
                    fontWeight="600"
                    opacity={animatedValues[index]}
                  >
                    {item.value}
                  </SvgText>
                )}
              </React.Fragment>
            );
          })}
        </Svg>

        {/* Interactive Legend */}
        <View style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          justifyContent: 'center',
          marginTop: 20,
          gap: 12,
        }}>
          {data.map((item, index) => (
            <Pressable
              key={index}
              onPress={() => handleBarPress(index)}
              style={({ pressed }) => ({
                flexDirection: 'row',
                alignItems: 'center',
                backgroundColor: pressed ? AC.tertiarySystemFill : 'transparent',
                padding: 8,
                borderRadius: 8,
                borderCurve: 'continuous',
              })}
            >
              <View
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: 6,
                  backgroundColor: item.color || AC.systemBlue,
                  marginRight: 6,
                }}
              />
              <Text
                style={{
                  fontSize: 14,
                  color: AC.label,
                  fontWeight: '500',
                }}
                selectable
              >
                {item.label}: {item.value}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
    </View>
  );
}

// Sample data for demonstration
export const sampleChartData: ChartData[] = [
  { label: 'Jan', value: 65, color: AC.systemBlue },
  { label: 'Feb', value: 78, color: AC.systemGreen },
  { label: 'Mar', value: 52, color: AC.systemOrange },
  { label: 'Apr', value: 89, color: AC.systemPurple },
  { label: 'May', value: 94, color: AC.systemRed },
  { label: 'Jun', value: 73, color: AC.systemTeal },
];