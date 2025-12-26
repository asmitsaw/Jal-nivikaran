import { useColorScheme } from "@/hooks/useColorScheme";
import { Colors } from "@/constants/Colors";

export function useThemeColors() {
  const colorScheme = useColorScheme() ?? "light";
  const colors = Colors[colorScheme];

  return {
    ...colors,
    // Additional theme-aware colors
    card: colorScheme === "dark" ? "#1e293b" : "#ffffff",
    cardBorder: colorScheme === "dark" ? "#334155" : "#e2e8f0",
    backgroundSecondary: colorScheme === "dark" ? "#0f172a" : "#f8fafc",
    textSecondary: colorScheme === "dark" ? "#94a3b8" : "#64748b",
    border: colorScheme === "dark" ? "#334155" : "#e2e8f0",
    inputBackground: colorScheme === "dark" ? "#1e293b" : "#ffffff",
    shadow: colorScheme === "dark" ? "rgba(0, 0, 0, 0.3)" : "rgba(0, 0, 0, 0.1)",
  };
}

