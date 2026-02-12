import React, { useState } from "react";
import { ScrollView, Text, View, Pressable, useColorScheme } from "react-native";
import AnimatedChart, { sampleChartData } from "@/components/animated-chart";
import LineChart, { sampleLineData } from "@/components/line-chart";
import * as AC from "@bacons/apple-colors";
import * as Haptics from "expo-haptics";

export default function IndexRoute() {
  const colorScheme = useColorScheme();
  const [refreshKey, setRefreshKey] = useState(0);

  const handleRefresh = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setRefreshKey(prev => prev + 1);
  };

  const revenueData = [
    { label: 'Q1', value: 125000, color: AC.systemBlue },
    { label: 'Q2', value: 156000, color: AC.systemGreen },
    { label: 'Q3', value: 142000, color: AC.systemOrange },
    { label: 'Q4', value: 189000, color: AC.systemPurple },
  ];

  const performanceData = [
    { label: 'Mon', value: 82 },
    { label: 'Tue', value: 95 },
    { label: 'Wed', value: 73 },
    { label: 'Thu', value: 88 },
    { label: 'Fri', value: 92 },
    { label: 'Sat', value: 67 },
    { label: 'Sun', value: 78 },
  ];

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      style={{
        backgroundColor: colorScheme === 'dark' ? AC.systemBackground : AC.secondarySystemBackground,
      }}
    >
      {/* Header */}
      <View style={{
        paddingHorizontal: 20,
        paddingTop: 20,
        paddingBottom: 10,
      }}>
        <Text style={{
          fontSize: 34,
          fontWeight: '700',
          color: AC.label,
          marginBottom: 8,
        }} selectable>
          Analytics Dashboard
        </Text>
        <Text style={{
          fontSize: 16,
          color: AC.secondaryLabel,
          lineHeight: 22,
        }} selectable>
          Beautiful SwiftUI-style charts with smooth animations
        </Text>
      </View>

      {/* Revenue Chart */}
      <AnimatedChart
        key={`revenue-${refreshKey}`}
        data={revenueData}
        title="Quarterly Revenue"
        height={320}
      />

      {/* Performance Trend */}
      <LineChart
        key={`performance-${refreshKey}`}
        data={performanceData}
        title="Weekly Performance"
        color={AC.systemGreen}
        height={280}
      />

      {/* Sample Charts */}
      <AnimatedChart
        key={`sample-${refreshKey}`}
        data={sampleChartData}
        title="Monthly Growth"
        height={300}
      />

      <LineChart
        key={`trend-${refreshKey}`}
        data={sampleLineData}
        title="Growth Trend"
        color={AC.systemIndigo}
        height={260}
      />

      {/* Refresh Button */}
      <View style={{ padding: 20, alignItems: 'center' }}>
        <Pressable
          onPress={handleRefresh}
          style={({ pressed }) => ({
            backgroundColor: pressed ? AC.systemBlue + '20' : AC.systemBlue,
            paddingHorizontal: 32,
            paddingVertical: 16,
            borderRadius: 12,
            borderCurve: 'continuous',
            shadowColor: AC.systemBlue,
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 8,
            transform: [{ scale: pressed ? 0.95 : 1 }],
          })}
        >
          <Text style={{
            color: 'white',
            fontSize: 16,
            fontWeight: '600',
          }}>
            Refresh Charts
          </Text>
        </Pressable>
      </View>

      {/* Footer spacing */}
      <View style={{ height: 40 }} />
    </ScrollView>
  );
}
