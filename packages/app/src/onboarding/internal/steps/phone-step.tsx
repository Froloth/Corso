import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";
import { WaysToConnect } from "@/devices";

/**
 * Connect a phone the same ways the host's Devices settings offer. Corso is not listed in the
 * app stores, so the phone runs a build you install yourself.
 */
export function PhoneStep({ serverId }: { serverId: string }) {
  return (
    <View style={styles.container}>
      <WaysToConnect serverId={serverId} />
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  container: {
    gap: theme.spacing[6],
  },
}));
