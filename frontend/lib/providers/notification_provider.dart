import 'package:flutter/material.dart';
import 'package:dio/dio.dart';
import '../models/notification_model.dart';
import '../config/api_config.dart';

class NotificationProvider with ChangeNotifier {
  List<NotificationModel> _notifications = [];
  bool _isLoading = false;
  int _unreadCount = 0;

  List<NotificationModel> get notifications => _notifications;
  bool get isLoading => _isLoading;
  int get unreadCount => _unreadCount;

  // Get unread notifications
  List<NotificationModel> get unreadNotifications =>
      _notifications.where((n) => !n.isRead).toList();

  // Fetch all notifications
  Future<void> fetchNotifications(String token) async {
    _isLoading = true;
    notifyListeners();

    try {
      print("🔔 Fetching notifications...");
      print("📍 URL: ${ApiConfig.getBaseUrl()}/notifications");
      print("🔑 Token: ${token.substring(0, 20)}...");

      final response = await Dio().get(
        '${ApiConfig.getBaseUrl()}/notifications',
        options: Options(headers: {'Authorization': 'Bearer $token'}),
      );

      print("✅ Response status: ${response.statusCode}");
      print("📦 Response data type: ${response.data.runtimeType}");
      print("📦 Response data: ${response.data}");

      final List<dynamic> data = response.data;
      print("📊 Total notifications: ${data.length}");

      _notifications = data
          .map((json) => NotificationModel.fromJson(json))
          .toList();

      print("✅ Parsed ${_notifications.length} notifications");

      // Update unread count
      _unreadCount = _notifications.where((n) => !n.isRead).length;
      print("🔔 Unread count: $_unreadCount");
    } catch (e) {
      print("❌ Error fetch notifications: $e");
      if (e is DioException) {
        print("❌ DioException details:");
        print("   Status code: ${e.response?.statusCode}");
        print("   Response data: ${e.response?.data}");
        print("   Error message: ${e.message}");
      }
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  // Get unread count only (lightweight)
  Future<void> fetchUnreadCount(String token) async {
    try {
      final response = await Dio().get(
        '${ApiConfig.getBaseUrl()}/notifications/unread-count',
        options: Options(headers: {'Authorization': 'Bearer $token'}),
      );

      _unreadCount = response.data['count'] ?? 0;
      notifyListeners();
    } catch (e) {
      print("❌ Error fetch unread count: $e");
    }
  }

  // Mark single notification as read
  Future<bool> markAsRead(String notificationId, String token) async {
    try {
      final response = await Dio().patch(
        '${ApiConfig.getBaseUrl()}/notifications/$notificationId/read',
        options: Options(headers: {'Authorization': 'Bearer $token'}),
      );

      if (response.statusCode == 200) {
        // Update local state
        final index = _notifications.indexWhere((n) => n.id == notificationId);
        if (index != -1) {
          _notifications[index] = NotificationModel.fromJson(
            response.data['notification'],
          );
          _unreadCount = _notifications.where((n) => !n.isRead).length;
          notifyListeners();
        }
        return true;
      }
      return false;
    } catch (e) {
      print("❌ Error mark as read: $e");
      return false;
    }
  }

  // Mark all notifications as read
  Future<bool> markAllAsRead(String token) async {
    try {
      final response = await Dio().patch(
        '${ApiConfig.getBaseUrl()}/notifications/read-all',
        options: Options(headers: {'Authorization': 'Bearer $token'}),
      );

      if (response.statusCode == 200) {
        // Update local state - mark all as read
        _notifications = _notifications.map((n) {
          return NotificationModel(
            id: n.id,
            userId: n.userId,
            type: n.type,
            title: n.title,
            message: n.message,
            claimId: n.claimId,
            itemId: n.itemId,
            isRead: true,
            createdAt: n.createdAt,
          );
        }).toList();

        _unreadCount = 0;
        notifyListeners();
        return true;
      }
      return false;
    } catch (e) {
      print("❌ Error mark all as read: $e");
      return false;
    }
  }

  // Clear all notifications (local only)
  void clearNotifications() {
    _notifications = [];
    _unreadCount = 0;
    notifyListeners();
  }
}
