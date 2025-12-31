import 'package:dio/dio.dart';
import 'package:url_launcher/url_launcher.dart';
import '../config/api_config.dart';

class ApiService {
  // Gunakan konfigurasi dinamis berdasarkan platform
  static final String baseUrl = ApiConfig.getBaseUrl();

  final Dio _dio = Dio(
    BaseOptions(
      baseUrl: baseUrl,
      connectTimeout: const Duration(seconds: 10),
      receiveTimeout: const Duration(seconds: 10),
    ),
  );

  // Fungsi untuk Register
  Future<Response> register(
    String name,
    String email,
    String password,
    String whatsapp,
  ) async {
    try {
      return await _dio.post(
        '/auth/register',
        data: {
          'name': name,
          'email': email,
          'password': password,
          'whatsapp': whatsapp,
        },
      );
    } on DioException catch (e) {
      throw e.response?.data['msg'] ?? 'Terjadi kesalahan sistem';
    }
  }

  // Fungsi untuk Login
  Future<Response> login(String email, String password) async {
    try {
      return await _dio.post(
        '/auth/login',
        data: {'email': email, 'password': password},
      );
    } on DioException catch (e) {
      throw e.response?.data['msg'] ?? 'Login gagal, periksa koneksi';
    }
  }

  // Fungsi untuk membuka WhatsApp dengan pesan tertentu
  static Future<void> launchWhatsApp(String phone, String message) async {
    // Memastikan format nomor mulai dengan kode negara (62 untuk Indonesia)
    String formattedPhone = phone.startsWith('0')
        ? '62${phone.substring(1)}'
        : phone;

    final Uri url = Uri.parse(
      "https://wa.me/$formattedPhone?text=${Uri.encodeComponent(message)}",
    );

    if (!await launchUrl(url, mode: LaunchMode.externalApplication)) {
      throw 'Tidak dapat membuka WhatsApp';
    }
  }
}
