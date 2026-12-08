// app/(tabs)/statistics.tsx

import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import StatBar from "../../components/stat-bar";
import {
  LAST_OPENED_KEY,
  STORAGE_KEY,
  useStudents,
} from "../../context/students-context";

const BAR_COLOURS = [
  "#0D9488",
  "#185FA5",
  "#7C3AED",
  "#F59E0B",
  "#EF4444",
  "#059669",
];

export default function Statistics() {
  const { students, dispatch } = useStudents();
  const prevCount = useRef(students.length);
  const [countBadge, setCountBadge] = useState<string | null>(null);
  const [lastOpened, setLastOpened] = useState<string | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(LAST_OPENED_KEY)
      .then((val) => {
        if (val) setLastOpened(new Date(val).toLocaleString());
      })
      .catch((err) => console.error("Last opened load error:", err));
  }, []);

  const clearStorage = async () => {
    await AsyncStorage.removeItem(STORAGE_KEY);
    dispatch({ type: "RESET" });
  };

  const handleClearStorage = () => {
    const message =
      "Clear all saved students from storage and restore the default list?";

    if (Platform.OS === "web") {
      if (window.confirm(message)) {
        clearStorage();
      }
      return;
    }

    Alert.alert("Clear Storage", message, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Clear",
        style: "destructive",
        onPress: () => {
          clearStorage();
        },
      },
    ]);
  };

  useEffect(() => {
    const diff = students.length - prevCount.current;
    if (diff > 0) {
      setCountBadge(`↑ ${diff} added`);
    } else if (diff < 0) {
      setCountBadge(`↓ ${Math.abs(diff)} removed`);
    }
    prevCount.current = students.length;

    if (diff !== 0) {
      const timer = setTimeout(() => setCountBadge(null), 2000);
      return () => clearTimeout(timer);
    }
  }, [students.length]);

  const avgSkills = useMemo(() => {
    if (!students.length) return "0";
    const total = students.reduce((sum, s) => sum + s.skills.length, 0);
    return (total / students.length).toFixed(1);
  }, [students]);

  // Derived value 1: department breakdown
  // Only recomputes when students changes.
  const deptStats = useMemo(() => {
    const counts: Record<string, number> = {};
    students.forEach((s) => {
      counts[s.department] = (counts[s.department] ?? 0) + 1;
    });
    return Object.entries(counts)
      .map(([dept, count]) => ({ dept, count }))
      .sort((a, b) => b.count - a.count);
  }, [students]);

  // Derived value 2: top skills ranking
  const topSkills = useMemo(() => {
    const counts: Record<string, number> = {};
    students.forEach((s) => {
      s.skills.forEach((skill) => {
        counts[skill] = (counts[skill] ?? 0) + 1;
      });
    });
    return Object.entries(counts)
      .map(([skill, count]) => ({ skill, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [students]);

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryNumber}>{students.length}</Text>
          <Text style={styles.summaryLabel}>Total Students</Text>
          {countBadge && <Text style={styles.countBadge}>{countBadge}</Text>}
        </View>

        <View style={styles.avgCard}>
          <Text style={styles.avgNumber}>{avgSkills}</Text>
          <Text style={styles.avgLabel}>Average Skills Per Student</Text>
        </View>

        <Text style={styles.sectionTitle}>By Department</Text>
        <View style={styles.card}>
          {deptStats.map(({ dept, count }, i) => (
            <StatBar
              key={dept}
              label={dept}
              count={count}
              total={students.length}
              colour={BAR_COLOURS[i % BAR_COLOURS.length]}
            />
          ))}
        </View>

        <Text style={styles.sectionTitle}>Top Skills</Text>
        <View style={styles.card}>
          {topSkills.map(({ skill, count }, i) => (
            <View key={skill} style={styles.skillRow}>
              <Text style={styles.rank}>#{i + 1}</Text>
              <Text style={styles.skillName}>{skill}</Text>
              <Text style={styles.skillCount}>
                {count} student{count !== 1 ? "s" : ""}
              </Text>
            </View>
          ))}
        </View>

        {lastOpened && (
          <Text style={styles.lastOpenedText}>Last opened: {lastOpened}</Text>
        )}

        <Pressable style={styles.clearButton} onPress={handleClearStorage}>
          <Text style={styles.clearButtonText}>Clear Storage</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#F0F4F8" },
  content: { padding: 16, paddingBottom: 40 },
  summaryCard: {
    backgroundColor: "#0D1F4E",
    borderRadius: 14,
    padding: 24,
    alignItems: "center",
    marginBottom: 20,
  },
  summaryNumber: { fontSize: 48, fontWeight: "800", color: "#FFFFFF" },
  summaryLabel: { fontSize: 14, color: "#CCFBF1", marginTop: 4 },
  countBadge: {
    marginTop: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: "#0D9488",
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
    overflow: "hidden",
  },
  avgCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 16,
    alignItems: "center",
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  avgNumber: { fontSize: 28, fontWeight: "800", color: "#0D9488" },
  avgLabel: { fontSize: 13, color: "#64748B", marginTop: 2 },
  sectionTitle: {
    fontSize: 11,
    fontWeight: "700",
    color: "#94A3B8",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 10,
    marginTop: 4,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  skillRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  rank: { fontSize: 14, fontWeight: "700", color: "#0D9488", width: 32 },
  skillName: { flex: 1, fontSize: 14, color: "#334155" },
  skillCount: { fontSize: 12, color: "#94A3B8" },
  lastOpenedText: {
    fontSize: 12,
    color: "#64748B",
    textAlign: "center",
    marginBottom: 16,
  },
  clearButton: {
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#EF4444",
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
  },
  clearButtonText: {
    color: "#EF4444",
    fontSize: 14,
    fontWeight: "700",
  },
});
