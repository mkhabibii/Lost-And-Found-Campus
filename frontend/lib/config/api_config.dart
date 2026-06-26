import 'dart:io';
import 'package:flutter/foundation.dart' show kIsWeb;

class ApiConfig {
  static const String _laptopIP = "192.168.1.100";

  static String getBaseUrl() {
    if (kIsWeb) {
      // Untuk Chrome/Web Browser
      return 'http://localhost:3000/api';
    } else if (Platform.isAndroid) {
      return 'http://10.0.2.2:3000/api';
      // return 'http://$_laptopIP:3000/api';
    } else if (Platform.isIOS) {
      // Untuk iOS Simulator
      return 'http://localhost:3000/api';
    }

    return 'http://localhost:3000/api';
  }

  /// image base URL (untuk load gambar)
  static String getImageBaseUrl() {
    if (kIsWeb) {
      return 'http://localhost:3000';
    } else if (Platform.isAndroid) {
      return 'http://10.0.2.2:3000';
      // return 'http://$_laptopIP:3000'
    } else if (Platform.isIOS) {
      return 'http://localhost:3000';
    }

    return 'http://localhost:3000';
  }
}
