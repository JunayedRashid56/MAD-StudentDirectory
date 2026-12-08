// app/(tabs)/index.tsx
import { router } from "expo-router";
import {
  ComponentRef,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Platform,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import SearchBar from "../../components/search-bar";
import StudentDetail from "../../components/student-detail";
import StudentItem from "../../components/student-item";
import { useStudents } from "../../context/students-context";
import { Student } from "../../data/students";
import { useDebounce } from "../../hooks/use-debounce";

export default function Index() {
  const { students, dispatch, isLoading } = useStudents();
  const [query, setQuery] = useState("");
  const [sortAsc, setSortAsc] = useState(true);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const debouncedQuery = useDebounce(query, 500);
  const searchRef = useRef<ComponentRef<typeof TextInput>>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      searchRef.current?.focus();
    }, 300);
    return () => clearTimeout(timer);
  }, []);

  const handleReset = () => {
    const message =
      "Are you sure you want to reset the directory to the default list?";

    if (Platform.OS === "web") {
      if (window.confirm(message)) {
        dispatch({ type: "RESET" });
      }
      return;
    }

    Alert.alert("Reset Directory", message, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Reset",
        style: "destructive",
        onPress: () => dispatch({ type: "RESET" }),
      },
    ]);
  };

  const filtered = useMemo(() => {
    return students.filter(
      (s) =>
        s.name.toLowerCase().includes(debouncedQuery.toLowerCase()) ||
        s.department.toLowerCase().includes(debouncedQuery.toLowerCase()),
    );
  }, [students, debouncedQuery]);

  const sorted = [...filtered].sort((a, b) =>
    sortAsc ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name),
  );

  const handleSelect = useCallback((student: Student) => {
    setSelectedStudent((prev) => (prev?.id === student.id ? null : student));
  }, []);

  const selected = students.find((s) => s.id === selectedStudent?.id) ?? null;

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#0D9488" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.titleBar}>
        <Text style={styles.title}>Student Directory ({students.length})</Text>
        <View style={styles.actionButtons}>
          <Pressable
            style={styles.sortButton}
            onPress={() => setSortAsc((prev) => !prev)}
          >
            <Text style={styles.sortButtonText}>{sortAsc ? "A→Z" : "Z→A"}</Text>
          </Pressable>
          <Pressable style={styles.resetButton} onPress={handleReset}>
            <Text style={styles.resetButtonText}>Reset</Text>
          </Pressable>
          <Pressable
            style={styles.addButton}
            onPress={() => router.push("/add-student")}
          >
            <Text style={styles.addButtonText}>+ Add</Text>
          </Pressable>
        </View>
      </View>

      <SearchBar value={query} onChangeText={setQuery} />

      <FlatList
        data={sorted}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={
          <View style={styles.listHeader}>
            <Text style={styles.listHeaderText}>
              Showing {sorted.length} of {students.length} students
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <StudentItem
            student={item}
            onPress={handleSelect}
            isSelected={selectedStudent?.id === item.id}
          />
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No students match "{query}"</Text>
          </View>
        }
      />

      {selected && <StudentDetail student={selected} />}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#F0F4F8" },
  titleBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: "#0D1F4E",
  },
  title: { fontSize: 18, fontWeight: "bold", color: "#FFFFFF" },
  actionButtons: { flexDirection: "row", gap: 8, alignItems: "center" },
  sortButton: {
    backgroundColor: "#1E3A8A",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  sortButtonText: { color: "#FFFFFF", fontWeight: "700", fontSize: 12 },
  resetButton: {
    backgroundColor: "#475569",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  resetButtonText: { color: "#FFFFFF", fontWeight: "700", fontSize: 12 },
  addButton: {
    backgroundColor: "#0D9488",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
  },
  addButtonText: { color: "#FFFFFF", fontWeight: "700", fontSize: 13 },
  empty: { padding: 40, alignItems: "center" },
  emptyText: { fontSize: 14, color: "#94A3B8" },
  listHeader: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: "#E2E8F0",
  },
  listHeaderText: { fontSize: 12, fontWeight: "600", color: "#475569" },
});
