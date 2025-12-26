import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  SafeAreaView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/providers/auth-provider";
import { useLanguage, getLanguageName } from "@/providers/language-provider";
import { useTheme } from "@/providers/theme-provider";
import { router } from "expo-router";
import {
  ChevronRight,
  Bell,
  Lock,
  Globe,
  HelpCircle,
  LogOut,
  User,
  Moon,
} from "lucide-react-native";
import { FarmerHeader, AiFab } from "@/components/FarmerHeader";
import { LanguageSelectionModal } from "@/components/LanguageSelectionModal";
import { useThemeColors } from "@/hooks/useThemeColors";

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();
  const { language, t } = useLanguage();
  const { theme, setTheme } = useTheme();
  const colors = useThemeColors();
  const [notifications, setNotifications] = useState(true);
  const isDark = theme === "dark";
  const [languageModalVisible, setLanguageModalVisible] = useState(false);

  const handleLogout = async () => {
    await logout();
    router.replace("/login");
  };

  const SettingItem = ({
    icon: Icon,
    title,
    subtitle,
    onPress,
    rightElement,
  }: {
    icon: any;
    title: string;
    subtitle?: string;
    onPress?: () => void;
    rightElement?: React.ReactNode;
  }) => {
    const colors = useThemeColors();
    return (
      <TouchableOpacity
        style={styles.settingItem}
        onPress={onPress}
        disabled={!onPress && !rightElement}
      >
        <View style={styles.settingLeft}>
          <View style={styles.iconContainer}>
            <Icon size={20} color="#1A73E8" />
          </View>
          <View style={styles.settingText}>
            <Text style={[styles.settingTitle, { color: colors.text }]}>{title}</Text>
            {subtitle && <Text style={[styles.settingSubtitle, { color: colors.textSecondary }]}>{subtitle}</Text>}
          </View>
        </View>
        {rightElement || (onPress && <ChevronRight size={20} color={colors.textSecondary} />)}
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background, paddingBottom: insets.bottom }]}>
      <FarmerHeader />
      <AiFab />
      <ScrollView
        style={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Section */}
        <View style={[styles.profileSection, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
          <View style={styles.profileAvatar}>
            <Text style={styles.profileInitial}>
              {(user?.name || "F").charAt(0).toUpperCase()}
            </Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={[styles.profileName, { color: colors.text }]}>{user?.name || "Farmer"}</Text>
            <Text style={[styles.profileEmail, { color: colors.textSecondary }]}>{user?.email || "farmer@example.com"}</Text>
          </View>
        </View>

        {/* Account Settings */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>{t("settings.account")}</Text>
          <View style={[styles.sectionContent, { backgroundColor: colors.card, shadowColor: colors.shadow }]}>
            <SettingItem
              icon={User}
              title={t("settings.editProfile")}
              subtitle={t("settings.editProfileSubtitle")}
              onPress={() => {}}
            />
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <SettingItem
              icon={Lock}
              title={t("settings.changePassword")}
              subtitle={t("settings.changePasswordSubtitle")}
              onPress={() => {}}
            />
          </View>
        </View>

        {/* Preferences */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>{t("settings.preferences")}</Text>
          <View style={[styles.sectionContent, { backgroundColor: colors.card, shadowColor: colors.shadow }]}>
            <SettingItem
              icon={Bell}
              title={t("settings.notifications")}
              subtitle={t("settings.notificationsSubtitle")}
              rightElement={
                <Switch
                  value={notifications}
                  onValueChange={setNotifications}
                  trackColor={{ false: "#e2e8f0", true: "#1A73E8" }}
                  thumbColor={notifications ? "#fff" : "#f1f5f9"}
                />
              }
            />
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <SettingItem
              icon={Moon}
              title={t("settings.darkMode")}
              subtitle={isDark ? t("settings.on") : t("settings.off")}
              rightElement={
                <Switch
                  value={isDark}
                  onValueChange={(val) => setTheme(val ? "dark" : "light")}
                  trackColor={{ false: colors.border, true: "#1A73E8" }}
                  thumbColor={isDark ? "#fff" : "#f1f5f9"}
                />
              }
            />
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <SettingItem
              icon={Globe}
              title={t("settings.language")}
              subtitle={getLanguageName(language)}
              onPress={() => setLanguageModalVisible(true)}
            />
          </View>
        </View>

        {/* Support */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>{t("settings.support")}</Text>
          <View style={[styles.sectionContent, { backgroundColor: colors.card, shadowColor: colors.shadow }]}>
            <SettingItem
              icon={HelpCircle}
              title={t("settings.helpSupport")}
              subtitle={t("settings.helpSupportSubtitle")}
              onPress={() => {}}
            />
          </View>
        </View>

        {/* Logout */}
        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
        >
          <LogOut size={20} color="#ef4444" />
          <Text style={styles.logoutText}>{t("settings.logout")}</Text>
        </TouchableOpacity>

        {/* Language Selection Modal */}
        <LanguageSelectionModal
          visible={languageModalVisible}
          onClose={() => setLanguageModalVisible(false)}
        />

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.text }]}>Avishkar v1.0.0</Text>
          <Text style={[styles.footerSubtext, { color: colors.textSecondary }]}>© 2025 All rights reserved</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flex: 1,
    paddingBottom: 80,
  },
  profileSection: {
    padding: 20,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    borderBottomWidth: 1,
  },
  profileAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#1A73E8",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
    shadowColor: "#1A73E8",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  profileInitial: {
    fontSize: 24,
    fontWeight: "900",
    color: "#ffffff",
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 4,
  },
  profileEmail: {
    fontSize: 13,
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "700",
    marginLeft: 20,
    marginBottom: 8,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  sectionContent: {
    borderRadius: 16,
    marginHorizontal: 20,
    overflow: "hidden",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  settingItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  settingLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: "rgba(26, 115, 232, 0.08)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  settingText: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 2,
  },
  settingSubtitle: {
    fontSize: 12,
  },
  divider: {
    height: 1,
    marginHorizontal: 16,
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(239, 68, 68, 0.08)",
    marginHorizontal: 20,
    marginTop: 24,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(239, 68, 68, 0.2)",
  },
  logoutText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#ef4444",
    marginLeft: 8,
  },
  footer: {
    alignItems: "center",
    paddingVertical: 24,
  },
  footerText: {
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 4,
  },
  footerSubtext: {
    fontSize: 12,
  },
});
