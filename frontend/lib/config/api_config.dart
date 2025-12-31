import 'dart:io';
import 'package:flutter/foundation.dart' show kIsWeb;

/// Konfigurasi API untuk berbagai platform
class ApiConfig {
  // ⚠️ PENTING: Ganti IP_LAPTOP_ANDA dengan IP laptop Anda
  // Cara cek IP:
  // Windows: buka CMD, ketik "ipconfig", lihat IPv4 Address
  // Mac/Linux: buka Terminal, ketik "ifconfig", lihat inet
  // Contoh: 192.168.1.100
  static const String _laptopIP = "192.168.1.100"; // ⬅️ GANTI INI!

  /// Get base URL berdasarkan platform
  static String getBaseUrl() {
    if (kIsWeb) {
      // Untuk Chrome/Web Browser
      return 'http://localhost:3000/api';
    } else if (Platform.isAndroid) {
      // Untuk Android
      // Jika pakai emulator: gunakan 10.0.2.2
      // Jika pakai HP real device: gunakan IP laptop

      // UNCOMMENT salah satu sesuai kebutuhan:
      return 'http://10.0.2.2:3000/api'; // ⬅️ Untuk EMULATOR
      // return 'http://$_laptopIP:3000/api'; // ⬅️ Untuk HP REAL DEVICE
    } else if (Platform.isIOS) {
      // Untuk iOS Simulator bisa pakai localhost
      return 'http://localhost:3000/api';
    }

    // Default fallback
    return 'http://localhost:3000/api';
  }

  /// Get image base URL (untuk load gambar)
  static String getImageBaseUrl() {
    if (kIsWeb) {
      return 'http://localhost:3000';
    } else if (Platform.isAndroid) {
      return 'http://10.0.2.2:3000'; // Emulator
      // return 'http://$_laptopIP:3000'; // HP real device
    } else if (Platform.isIOS) {
      return 'http://localhost:3000';
    }

    return 'http://localhost:3000';
  }
}
