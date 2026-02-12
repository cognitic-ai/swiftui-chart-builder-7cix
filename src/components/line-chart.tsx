import React, { useEffect } from 'react';
import { View, Text, useColorScheme } from 'react-native';
import { Svg, Path, Circle, Text as SvgText, Defs, LinearGradient, Stop } from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedProps,
  withTiming,
  withDelay,
  Easing,
} from 'react-native-reanimated';
import * as AC from '@bacons/apple-colors';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface LineChartData {
  label: string;
  value: number;
}

interface LineChartProps {
  data: LineChartData[];
  title?: string;
  height?: number;
  color?: string;
  animated?: boolean;
}

export default function LineChart({
  data,
  title = "Trend",
  height = 240,
  color = AC.systemBlue,
  animated = true,
}: LineChartProps) {
  const colorScheme = useColorScheme();
  const animationProgress = useSharedValue(0);
  const pointAnimations = data.map(() => useSharedValue(0));

  const maxValue = Math.max(...data.map(d => d.value));
  const minValue = Math.min(...data.map(d => d.value));
  const range = maxValue - minValue || 1;

  const chartHeight = height - 80;
  const chartWidth = 320;
  const padding = 40;

  useEffect(() => {
    if (animated) {
      animationProgress.value = withTiming(1, {
        duration: 1200,
        easing: Easing.out(Easing.cubic),
      });

      pointAnimations.forEach((animation, index) => {
        animation.value = withDelay(
          index * 100 + 500,
          withTiming(1, {
            duration: 600,
            easing: Easing.out(Easing.back(1.2)),
          })
        );
      });
    } else {
      animationProgress.value = 1;
      pointAnimations.forEach(animation => {
        animation.value = 1;
      });
    }
  }, [animated]);

  // Calculate points
  const points = data.map((item, index) => ({
    x: padding + (index * (chartWidth - padding * 2)) / (data.length - 1),
    y: chartHeight - ((item.value - minValue) / range) * (chartHeight - padding) + padding / 2,
    value: item.value,
    label: item.label,
  }));

  // Create path string
  const pathString = points.reduce((path, point, index) => {
    if (index === 0) {
      return `M${point.x},${point.y}`;
    }

    const prevPoint = points[index - 1];
    const cpx1 = prevPoint.x + (point.x - prevPoint.x) / 3;
    const cpy1 = prevPoint.y;
    const cpx2 = point.x - (point.x - prevPoint.x) / 3;
    const cpy2 = point.y;

    return `${path} C${cpx1},${cpy1} ${cpx2},${cpy2} ${point.x},${point.y}`;
  }, '');

  const animatedPathProps = useAnimatedProps(() => {
    return {
      strokeDasharray: `${300} ${300}`,
      strokeDashoffset: 300 * (1 - animationProgress.value),
    };
  });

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
        <Svg width={chartWidth} height={chartHeight}>
          <Defs>
            <LinearGradient
              id="lineGradient"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="0%"
            >
              <Stop offset="0%" stopColor={color} stopOpacity={0.8} />
              <Stop offset="100%" stopColor={color} stopOpacity={1} />
            </LinearGradient>

            <LinearGradient
              id="areaGradient"
              x1="0%"
              y1="0%"
              x2="0%"
              y2="100%"
            >
              <Stop offset="0%" stopColor={color} stopOpacity={0.2} />
              <Stop offset="100%" stopColor={color} stopOpacity={0.05} />
            </LinearGradient>
          </Defs>

          {/* Area under the curve */}
          <AnimatedPath
            d={`${pathString} L${points[points.length - 1].x},${chartHeight} L${points[0].x},${chartHeight} Z`}
            fill="url(#areaGradient)"
            animatedProps={animatedPathProps}
          />

          {/* Main line */}
          <AnimatedPath
            d={pathString}
            stroke="url(#lineGradient)"
            strokeWidth={3}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            animatedProps={animatedPathProps}
          />

          {/* Data points */}
          {points.map((point, index) => (
            <React.Fragment key={index}>
              <AnimatedCircle
                cx={point.x}
                cy={point.y}
                r={6}
                fill={colorScheme === 'dark' ? AC.systemBackground : 'white'}
                stroke={color}
                strokeWidth={3}
                opacity={pointAnimations[index]}
              />

              {/* Point value labels */}
              <SvgText
                x={point.x}
                y={point.y - 15}
                fontSize={11}
                fill={AC.label}
                textAnchor="middle"
                fontWeight="600"
                opacity={pointAnimations[index]}
              >
                {point.value}
              </SvgText>

              {/* X-axis labels */}
              <SvgText
                x={point.x}
                y={chartHeight - 10}
                fontSize={12}
                fill={AC.secondaryLabel}
                textAnchor="middle"
                fontWeight="500"
              >
                {point.label}
              </SvgText>
            </React.Fragment>
          ))}

          {/* Grid lines */}
          {[0.25, 0.5, 0.75].map((ratio, index) => {
            const y = chartHeight - (ratio * (chartHeight - padding)) + padding / 2;
            return (
              <Path
                key={index}
                d={`M${padding},${y} L${chartWidth - padding},${y}`}
                stroke={AC.separator}
                strokeWidth={0.5}
                strokeDasharray="4,4"
                opacity={0.3}
              />
            );
          })}
        </Svg>
      </View>

      {/* Summary stats */}
      <View style={{
        flexDirection: 'row',
        justifyContent: 'space-around',
        marginTop: 20,
        paddingTop: 16,
        borderTopWidth: 0.5,
        borderTopColor: AC.separator,
      }}>
        <View style={{ alignItems: 'center' }}>
          <Text style={{ fontSize: 12, color: AC.secondaryLabel, fontWeight: '500' }}>
            Min
          </Text>
          <Text style={{ fontSize: 16, color: AC.label, fontWeight: '600', marginTop: 2 }} selectable>
            {minValue}
          </Text>
        </View>
        <View style={{ alignItems: 'center' }}>
          <Text style={{ fontSize: 12, color: AC.secondaryLabel, fontWeight: '500' }}>
            Max
          </Text>
          <Text style={{ fontSize: 16, color: AC.label, fontWeight: '600', marginTop: 2 }} selectable>
            {maxValue}
          </Text>
        </View>
        <View style={{ alignItems: 'center' }}>
          <Text style={{ fontSize: 12, color: AC.secondaryLabel, fontWeight: '500' }}>
            Avg
          </Text>
          <Text style={{ fontSize: 16, color: AC.label, fontWeight: '600', marginTop: 2 }} selectable>
            {Math.round(data.reduce((sum, item) => sum + item.value, 0) / data.length)}
          </Text>
        </View>
      </View>
    </View>
  );
}

// Sample data for demonstration
export const sampleLineData: LineChartData[] = [
  { label: 'Jan', value: 32 },
  { label: 'Feb', value: 45 },
  { label: 'Mar', value: 28 },
  { label: 'Apr', value: 67 },
  { label: 'May', value: 89 },
  { label: 'Jun', value: 76 },
  { label: 'Jul', value: 94 },
];