import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../services/api_service.dart';

class AuthProvider with ChangeNotifier {
  String? _token;
  Map<String, dynamic>? _user;

  String? get token => _token;
  Map<String, dynamic>? get user => _user;
  bool get isAuthenticated => _token != null;

  // Getter untuk user data
  String? get userId => _user?['_id'];
  String? get username => _user?['name'];
  String? get email => _user?['email'];

  // Fungsi untuk Login
  Future<void> login(String email, String password) async {
    try {
      final response = await ApiService().login(email, password);
      _token = response.data['token'];
      _user = response.data['user'];

      // Simpan token secara permanen di memori HP agar tidak hilang saat app ditutup
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString('token', _token!);

      notifyListeners(); // Memberitahu semua halaman bahwa status login berubah
    } catch (e) {
      rethrow;
    }
  }

  // Fungsi untuk Logout
  Future<void> logout() async {
    _token = null;
    _user = null;
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove('token');
    notifyListeners();
  }

  // Fungsi untuk cek apakah user sudah login sebelumnya (saat aplikasi baru dibuka)
  Future<void> tryAutoLogin() async {
    final prefs = await SharedPreferences.getInstance();
    if (!prefs.containsKey('token')) return;
    _token = prefs.getString('token');
    notifyListeners();
  }
}
