import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:dio/dio.dart';
import '../config/api_config.dart';
import '../services/api_service.dart';

class AuthProvider with ChangeNotifier {
  String? _token;
  Map<String, dynamic>? _user;

  String? get token => _token;
  Map<String, dynamic>? get user => _user;
  bool get isAuthenticated => _token != null;

  // Getter untuk user data
  String? get userId => _user?['id'];
  String? get username => _user?['name'];
  String? get email => _user?['email'];

  // Fungsi untuk Login
  Future<void> login(String email, String password) async {
    try {
      final response = await ApiService().login(email, password);
      _token = response.data['token'];
      _user = response.data['user'];

      // Simpan token DAN user data secara permanen
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString('token', _token!);

      // Simpan user data sebagai JSON string
      if (_user != null) {
        await prefs.setString('userId', _user!['id']);
        await prefs.setString('userName', _user!['name'] ?? '');
        await prefs.setString('userEmail', _user!['email'] ?? '');
      }

      print("✅ Login success - User ID: ${_user?['id']}");

      notifyListeners();
    } catch (e) {
      print("❌ Login error: $e");
      rethrow;
    }
  }

  // Fungsi untuk Logout
  Future<void> logout() async {
    _token = null;
    _user = null;
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove('token');
    await prefs.remove('userId');
    await prefs.remove('userName');
    await prefs.remove('userEmail');
    notifyListeners();
  }

  // Fungsi untuk cek apakah user sudah login sebelumnya
  Future<void> tryAutoLogin() async {
    final prefs = await SharedPreferences.getInstance();

    if (!prefs.containsKey('token')) {
      print("⚠️ No token found");
      return;
    }

    _token = prefs.getString('token');

    // Restore user data dari SharedPreferences
    final userId = prefs.getString('userId');
    final userName = prefs.getString('userName');
    final userEmail = prefs.getString('userEmail');

    if (userId != null) {
      _user = {'id': userId, 'name': userName ?? '', 'email': userEmail ?? ''};
      print("✅ Auto-login success - User ID: $userId");
    } else {
      // Jika tidak ada user data tersimpan, coba fetch dari server
      await _fetchUserData();
    }

    notifyListeners();
  }

  // Fungsi untuk fetch user data dari server menggunakan token
  Future<void> _fetchUserData() async {
    if (_token == null) return;

    try {
      final response = await Dio().get(
        '${ApiConfig.getBaseUrl()}/auth/me',
        options: Options(headers: {'Authorization': 'Bearer $_token'}),
      );

      if (response.statusCode == 200) {
        _user = response.data['user'];

        // Simpan ke SharedPreferences
        final prefs = await SharedPreferences.getInstance();
        if (_user != null) {
          await prefs.setString('userId', _user!['id']);
          await prefs.setString('userName', _user!['name'] ?? '');
          await prefs.setString('userEmail', _user!['email'] ?? '');
        }

        print("✅ User data fetched - User ID: ${_user?['id']}");
        notifyListeners();
      }
    } catch (e) {
      print("❌ Error fetching user data: $e");
      // Jika gagal fetch user data, logout
      await logout();
    }
  }
}
