import { Station } from "@/providers/stations-provider";
import { useLanguage } from "@/providers/language-provider";
import { Calendar, Database, MapPin, Ruler } from "lucide-react-native";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

interface MetadataTabProps {
  station: Station;
}

export function MetadataTab({ station }: MetadataTabProps) {
  const { t, translatePlace } = useLanguage();
  
  const MetadataItem = ({ 
    icon, 
    label, 
    value 
  }: {
    icon: React.ReactNode;
    label: string;
    value: string;
  }) => (
    <View style={styles.metadataItem}>
      <View style={styles.metadataIcon}>
        <Text>{icon}</Text>
      </View>
      <View style={styles.metadataText}>
        <Text style={styles.metadataLabel}>{label}</Text>
        <Text style={styles.metadataValue}>{value}</Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t("station.information")}</Text>
        <View style={styles.metadataGrid}>
          <MetadataItem
            icon={<MapPin size={20} color="#0891b2" />}
            label={t("station.location")}
            value={(() => {
              const translatedDistrict = translatePlace(station.district);
              const translatedState = translatePlace(station.state);
              return station.district && station.state 
                ? `${translatedDistrict}, ${translatedState}`
                : station.district || station.state || "";
            })()}
          />
          <MetadataItem
            icon={<Calendar size={20} color="#0891b2" />}
            label={t("station.installationDate")}
            value={new Date(station.installationDate).toLocaleDateString()}
          />
          <MetadataItem
            icon={<Ruler size={20} color="#0891b2" />}
            label={t("station.totalDepth")}
            value={`${station.depth.toFixed(1)} m`}
          />
          <MetadataItem
            icon={<Database size={20} color="#0891b2" />}
            label={t("station.stationId")}
            value={station.id}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t("station.aquiferProperties")}</Text>
        <View style={styles.metadataGrid}>
          <MetadataItem
            icon={<Database size={20} color="#059669" />}
            label={t("station.aquiferType")}
            value={station.aquiferType}
          />
          <MetadataItem
            icon={<Ruler size={20} color="#059669" />}
            label={t("station.specificYield")}
            value={station.specificYield.toString()}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t("station.coordinates")}</Text>
        <View style={styles.coordinatesCard}>
          <View style={styles.coordinateItem}>
            <Text style={styles.coordinateLabel}>{t("station.latitude")}</Text>
            <Text style={styles.coordinateValue}>{station.latitude.toFixed(6)}°</Text>
          </View>
          <View style={styles.coordinateItem}>
            <Text style={styles.coordinateLabel}>{t("station.longitude")}</Text>
            <Text style={styles.coordinateValue}>{station.longitude.toFixed(6)}°</Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t("station.technicalSpecs")}</Text>
        <View style={styles.specsCard}>
          <Text style={styles.specsText}>
            {t("station.technicalDesc")}
          </Text>
          <View style={styles.specsGrid}>
            <View style={styles.specItem}>
              <Text style={styles.specLabel}>{t("station.measurementRange")}</Text>
              <Text style={styles.specValue}>0-50 m</Text>
            </View>
            <View style={styles.specItem}>
              <Text style={styles.specLabel}>{t("station.accuracy")}</Text>
              <Text style={styles.specValue}>±0.1%</Text>
            </View>
            <View style={styles.specItem}>
              <Text style={styles.specLabel}>{t("station.resolution")}</Text>
              <Text style={styles.specValue}>1 mm</Text>
            </View>
            <View style={styles.specItem}>
              <Text style={styles.specLabel}>{t("station.dataInterval")}</Text>
              <Text style={styles.specValue}>1 hour</Text>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 20,
  },
  section: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1e293b",
  },
  metadataGrid: {
    gap: 12,
  },
  metadataItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f8fafc",
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  metadataIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#e0f2fe",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  metadataText: {
    flex: 1,
  },
  metadataLabel: {
    fontSize: 12,
    color: "#64748b",
    marginBottom: 2,
  },
  metadataValue: {
    fontSize: 14,
    fontWeight: "500",
    color: "#1e293b",
  },
  coordinatesCard: {
    backgroundColor: "#f0fdf4",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#bbf7d0",
  },
  coordinateItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 4,
  },
  coordinateLabel: {
    fontSize: 14,
    color: "#166534",
    fontWeight: "500",
  },
  coordinateValue: {
    fontSize: 14,
    fontWeight: "600",
    color: "#059669",
    fontFamily: "monospace",
  },
  specsCard: {
    backgroundColor: "#f8fafc",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  specsText: {
    fontSize: 13,
    color: "#64748b",
    lineHeight: 18,
    marginBottom: 16,
  },
  specsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  specItem: {
    flex: 1,
    minWidth: "45%",
    backgroundColor: "white",
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  specLabel: {
    fontSize: 11,
    color: "#64748b",
    marginBottom: 4,
  },
  specValue: {
    fontSize: 13,
    fontWeight: "600",
    color: "#0891b2",
  },
});