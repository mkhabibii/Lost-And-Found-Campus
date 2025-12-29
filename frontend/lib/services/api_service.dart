import 'package:dio/dio.dart';

class ApiService {
  // Gunakan IP laptop Anda jika tes di HP, atau localhost jika di Chrome
  static const String baseUrl = 'http://localhost:3000/api';

  final Dio _dio = Dio(
    BaseOptions(
      baseUrl: baseUrl,
      connectTimeout: const Duration(seconds: 5),
      receiveTimeout: const Duration(seconds: 3),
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
}
