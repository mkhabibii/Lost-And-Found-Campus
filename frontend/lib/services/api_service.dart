import 'package:dio/dio.dart';
import 'package:url_launcher/url_launcher.dart';
import '../config/api_config.dart';

class ApiService {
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
    String formattedPhone = phone.trim();

    formattedPhone = formattedPhone.replaceAll(RegExp(r'[^\d+]'), '');
    if (formattedPhone.startsWith('+62')) {
      formattedPhone = formattedPhone.substring(1);
    } else if (formattedPhone.startsWith('62')) {
    } else if (formattedPhone.startsWith('0')) {
      formattedPhone = '62${formattedPhone.substring(1)}';
    } else {}

    print("📱 Original phone: $phone");
    print("📱 Formatted phone: $formattedPhone");

    final Uri url = Uri.parse(
      "https://wa.me/$formattedPhone?text=${Uri.encodeComponent(message)}",
    );

    print("🔗 WhatsApp URL: $url");

    if (!await launchUrl(url, mode: LaunchMode.externalApplication)) {
      throw 'Tidak dapat membuka WhatsApp';
    }
  }
}
