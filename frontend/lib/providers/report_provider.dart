import 'package:flutter/material.dart';
import 'package:dio/dio.dart';
import '../models/report_model.dart';
import '../config/api_config.dart';

class ReportProvider with ChangeNotifier {
  List<Report> _myReports = [];
  bool _isLoading = false;
  String? _errorMessage;

  List<Report> get myReports => _myReports;
  bool get isLoading => _isLoading;
  String? get errorMessage => _errorMessage;

  // Create new report
  Future<bool> createReport({
    required String reportedItemId,
    required String category,
    required String description,
    String? proofImage,
    required String token,
  }) async {
    _isLoading = true;
    _errorMessage = null;
    notifyListeners();

    try {
      final response = await Dio().post(
        '${ApiConfig.getBaseUrl()}/reports',
        data: {
          'reportedItemId': reportedItemId,
          'category': category,
          'description': description,
          if (proofImage != null) 'proofImage': proofImage,
        },
        options: Options(headers: {'Authorization': 'Bearer $token'}),
      );

      if (response.statusCode == 201) {
        print('✅ Report created successfully');
        // Refresh my reports
        await fetchMyReports(token);
        return true;
      }
      return false;
    } on DioException catch (e) {
      print('❌ Error creating report: ${e.response?.data}');
      if (e.response?.data != null && e.response?.data['msg'] != null) {
        _errorMessage = e.response?.data['msg'];
      } else {
        _errorMessage = 'Gagal mengirim laporan';
      }
      return false;
    } catch (e) {
      print('❌ Error creating report: $e');
      _errorMessage = 'Terjadi kesalahan';
      return false;
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  // Get my reports
  Future<void> fetchMyReports(String token) async {
    _isLoading = true;
    _errorMessage = null;
    notifyListeners();

    try {
      final response = await Dio().get(
        '${ApiConfig.getBaseUrl()}/reports/my-reports',
        options: Options(headers: {'Authorization': 'Bearer $token'}),
      );

      if (response.statusCode == 200) {
        final List<dynamic> data = response.data;
        _myReports = data.map((json) => Report.fromJson(json)).toList();
        print('✅ Fetched ${_myReports.length} reports');
      }
    } on DioException catch (e) {
      print('❌ Error fetching reports: ${e.response?.data}');
      _errorMessage = 'Gagal memuat laporan';
    } catch (e) {
      print('❌ Error fetching reports: $e');
      _errorMessage = 'Terjadi kesalahan';
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  // Get report by ID
  Future<Report?> getReportById(String reportId, String token) async {
    try {
      final response = await Dio().get(
        '${ApiConfig.getBaseUrl()}/reports/$reportId',
        options: Options(headers: {'Authorization': 'Bearer $token'}),
      );

      if (response.statusCode == 200) {
        return Report.fromJson(response.data);
      }
      return null;
    } catch (e) {
      print('❌ Error fetching report: $e');
      return null;
    }
  }

  // Clear error message
  void clearError() {
    _errorMessage = null;
    notifyListeners();
  }

  // Get status color
  Color getStatusColor(String status) {
    switch (status) {
      case 'Pending':
        return Colors.orange;
      case 'Reviewed':
        return Colors.blue;
      case 'Resolved':
        return Colors.green;
      case 'Rejected':
        return Colors.red;
      default:
        return Colors.grey;
    }
  }

  // Get status icon
  IconData getStatusIcon(String status) {
    switch (status) {
      case 'Pending':
        return Icons.schedule;
      case 'Reviewed':
        return Icons.visibility;
      case 'Resolved':
        return Icons.check_circle;
      case 'Rejected':
        return Icons.cancel;
      default:
        return Icons.help_outline;
    }
  }
}
