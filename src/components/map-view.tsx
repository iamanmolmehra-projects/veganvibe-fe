import { Radius, Spacing } from '@/constants/spacing';
import { Typography } from '@/constants/typography';
import { MaterialIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { forwardRef, useImperativeHandle, useRef } from 'react';
import { Platform, StyleSheet, Text, View, ViewStyle } from 'react-native';
import NativeMapView, { Callout, Marker } from 'react-native-maps';
import { WebView } from 'react-native-webview';

export interface MapPin {
  id: string;
  latitude: number;
  longitude: number;
  title: string;
  description: string;
  imageUrl?: string;
  subtitle?: string;
  color?: string;
}

interface AppMapViewProps {
  style?: ViewStyle;
  initialLatitude: number;
  initialLongitude: number;
  latitudeDelta?: number;
  longitudeDelta?: number;
  markers: MapPin[];
  showsUserLocation?: boolean;
  userLatitude?: number;
  userLongitude?: number;
  onPanDrag?: () => void;
  onMarkerPress?: (id: string) => void;
  pinColor?: string;
}

export interface AppMapViewRef {
  animateToRegion: (region: {
    latitude: number;
    longitude: number;
    latitudeDelta: number;
    longitudeDelta: number;
  }) => void;
}

const AppMapView = forwardRef<AppMapViewRef, AppMapViewProps>(
  (
    {
      style,
      initialLatitude,
      initialLongitude,
      latitudeDelta = 0.12,
      longitudeDelta = 0.12,
      markers,
      showsUserLocation = true,
      userLatitude,
      userLongitude,
      onPanDrag,
      onMarkerPress,
      pinColor = '#154212',
    },
    ref,
  ) => {
    const nativeMapRef = useRef<NativeMapView>(null);
    const webViewRef = useRef<WebView>(null);

    useImperativeHandle(ref, () => ({
      animateToRegion: (region) => {
        if (Platform.OS === 'ios') {
          nativeMapRef.current?.animateToRegion(region);
        } else {
          webViewRef.current?.injectJavaScript(
            `map.setView([${region.latitude}, ${region.longitude}], 14); true;`,
          );
        }
      },
    }));

    if (Platform.OS === 'ios') {
      return (
        <NativeMapView
          ref={nativeMapRef}
          style={[styles.map, style]}
          initialRegion={{
            latitude: initialLatitude,
            longitude: initialLongitude,
            latitudeDelta,
            longitudeDelta,
          }}
          showsUserLocation={showsUserLocation}
          showsMyLocationButton={false}
          showsCompass={false}
          onPanDrag={onPanDrag}
        >
          {markers.map((marker) => (
            <Marker
              key={marker.id}
              coordinate={{
                latitude: marker.latitude,
                longitude: marker.longitude,
              }}
            >
              {/* Custom pin marker */}
              <View style={styles.customPin}>
                <View style={[styles.pinBody, { backgroundColor: marker.color ?? pinColor }]}>
                  <MaterialIcons name="restaurant" size={14} color="#ffffff" />
                </View>
                <View style={[styles.pinTail, { borderTopColor: marker.color ?? pinColor }]} />
              </View>

              <Callout
                tooltip
                onPress={() => onMarkerPress?.(marker.id)}
              >
                <View style={styles.calloutContainer}>
                  {marker.imageUrl && (
                    <Image
                      source={{ uri: marker.imageUrl }}
                      style={styles.calloutImage}
                      contentFit="cover"
                    />
                  )}
                  <View style={styles.calloutContent}>
                    <Text style={styles.calloutTitle}>{marker.title}</Text>
                    {marker.subtitle && (
                      <Text style={styles.calloutSubtitle}>{marker.subtitle}</Text>
                    )}
                    <View style={styles.calloutDescRow}>
                      <MaterialIcons name="eco" size={12} color="#7CB342" />
                      <Text style={styles.calloutDescription}>{marker.description}</Text>
                    </View>
                    <View style={styles.calloutAction}>
                      <Text style={styles.calloutActionText}>View Details</Text>
                      <MaterialIcons name="arrow-forward" size={14} color="#154212" />
                    </View>
                  </View>
                  <View style={styles.calloutArrow} />
                </View>
              </Callout>
            </Marker>
          ))}
        </NativeMapView>
      );
    }

    // Android - use Leaflet + OpenStreetMap via WebView
    const markersJson = JSON.stringify(
      markers.map((m) => ({
        id: m.id,
        lat: m.latitude,
        lng: m.longitude,
        title: m.title,
        subtitle: m.subtitle ?? '',
        desc: m.description,
        image: m.imageUrl ?? '',
      })),
    );

    const html = `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    html, body, #map { width: 100%; height: 100%; }
    .custom-popup .leaflet-popup-content-wrapper {
      border-radius: 16px;
      padding: 0;
      overflow: hidden;
      box-shadow: 0 4px 16px rgba(0,0,0,0.15);
    }
    .custom-popup .leaflet-popup-content {
      margin: 0;
      min-width: 220px;
    }
    .custom-popup .leaflet-popup-tip {
      background: white;
    }
    .popup-card {
      cursor: pointer;
    }
    .popup-img {
      width: 100%;
      height: 80px;
      object-fit: cover;
    }
    .popup-body {
      padding: 10px 12px;
    }
    .popup-title {
      font-family: system-ui, sans-serif;
      font-size: 15px;
      font-weight: 700;
      color: #154212;
      margin-bottom: 2px;
    }
    .popup-subtitle {
      font-size: 12px;
      color: #72796e;
      margin-bottom: 4px;
    }
    .popup-desc {
      font-size: 12px;
      color: #42493e;
      margin-bottom: 8px;
    }
    .popup-action {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 12px;
      font-weight: 600;
      color: #154212;
    }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    var map = L.map('map', { zoomControl: false }).setView([${initialLatitude}, ${initialLongitude}], 12);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: ''
    }).addTo(map);

    var markers = ${markersJson};

    var pinIcon = L.divIcon({
      html: '<svg width="32" height="40" viewBox="0 0 32 40" fill="none"><path d="M16 0C7.16 0 0 7.16 0 16c0 12 16 24 16 24s16-12 16-24C32 7.16 24.84 0 16 0z" fill="${pinColor}"/><circle cx="16" cy="16" r="7" fill="white"/><circle cx="16" cy="16" r="4" fill="${pinColor}"/></svg>',
      iconSize: [32, 40],
      iconAnchor: [16, 40],
      popupAnchor: [0, -40],
      className: ''
    });

    markers.forEach(function(m) {
      var imgHtml = m.image ? '<img class="popup-img" src="' + m.image + '" />' : '';
      var subtitleHtml = m.subtitle ? '<div class="popup-subtitle">' + m.subtitle + '</div>' : '';
      var popupContent = '<div class="popup-card" onclick="window.ReactNativeWebView.postMessage(JSON.stringify({type:\\'navigate\\',id:\\'' + m.id + '\\'}))">'
        + imgHtml
        + '<div class="popup-body">'
        + '<div class="popup-title">' + m.title + '</div>'
        + subtitleHtml
        + '<div class="popup-desc">' + m.desc + '</div>'
        + '<div class="popup-action"><span>View Details</span><span>→</span></div>'
        + '</div></div>';

      L.marker([m.lat, m.lng], { icon: pinIcon })
        .addTo(map)
        .bindPopup(popupContent, { className: 'custom-popup', closeButton: false });
    });

    map.on('movestart', function() {
      window.ReactNativeWebView.postMessage(JSON.stringify({type:'pan'}));
    });

    ${showsUserLocation && userLatitude && userLongitude ? `
    // User location blue dot
    var userDot = L.divIcon({
      html: '<div style="width:16px;height:16px;background:#4285F4;border-radius:50%;border:3px solid white;box-shadow:0 0 8px rgba(66,133,244,0.5);"></div>',
      iconSize: [16, 16],
      iconAnchor: [8, 8],
      className: ''
    });
    L.marker([${userLatitude}, ${userLongitude}], { icon: userDot, interactive: false }).addTo(map);
    ` : ''}
  </script>
</body>
</html>`;

    return (
      <WebView
        ref={webViewRef}
        style={[styles.map, style]}
        source={{ html }}
        scrollEnabled={false}
        overScrollMode="never"
        onMessage={(event) => {
          try {
            const data = JSON.parse(event.nativeEvent.data);
            if (data.type === 'pan' && onPanDrag) {
              onPanDrag();
            } else if (data.type === 'navigate' && onMarkerPress) {
              onMarkerPress(data.id);
            }
          } catch {
            // Legacy plain string messages
            if (event.nativeEvent.data === 'pan' && onPanDrag) {
              onPanDrag();
            }
          }
        }}
      />
    );
  },
);

AppMapView.displayName = 'AppMapView';

export { AppMapView };

const styles = StyleSheet.create({
  map: {
    flex: 1,
  },
  customPin: {
    alignItems: 'center',
  },
  pinBody: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#ffffff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  pinTail: {
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 8,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    marginTop: -2,
  },
  calloutContainer: {
    width: 250,
    backgroundColor: '#ffffff',
    borderRadius: Radius.xl,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  calloutImage: {
    width: '100%',
    height: 90,
  },
  calloutContent: {
    padding: Spacing.md,
    gap: 3,
  },
  calloutTitle: {
    ...Typography.labelLg,
    color: '#154212',
  },
  calloutSubtitle: {
    ...Typography.labelSm,
    color: '#72796e',
  },
  calloutDescRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  calloutDescription: {
    ...Typography.labelSm,
    color: '#42493e',
  },
  calloutAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginTop: Spacing.sm,
    paddingTop: Spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#e4e2e2',
  },
  calloutActionText: {
    ...Typography.labelSm,
    color: '#154212',
    fontWeight: '600',
  },
  calloutArrow: {
    position: 'absolute',
    bottom: -8,
    left: '50%',
    marginLeft: -8,
    width: 0,
    height: 0,
    borderLeftWidth: 8,
    borderRightWidth: 8,
    borderTopWidth: 8,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#ffffff',
  },
});
