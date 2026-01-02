import 'package:flutter/material.dart';
import 'package:dio/dio.dart';
import '../models/item_model.dart';
import '../config/api_config.dart';

class ItemProvider with ChangeNotifier {
  List<ItemModel> _items = [];
  bool _isLoading = false;

  List<ItemModel> get items => _items;
  bool get isLoading => _isLoading;

  Future<void> fetchItems() async {
    print("🔄 fetchItems() called");
    _isLoading = true;
    notifyListeners();

    try {
      final response = await Dio().get('${ApiConfig.getBaseUrl()}/items');
      print("✅ Response received from backend");
      print("📊 Response data type: ${response.data.runtimeType}");
      print("📊 Number of items: ${response.data.length}");

      final List<dynamic> data = response.data;
      _items = data.map((json) => ItemModel.fromJson(json)).toList();

      print("✅ Items parsed: ${_items.length}");
    } catch (e) {
      print("❌ Error ambil data: $e");
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  // Update status item (mark as complete)
  Future<bool> updateItemStatus(
    String itemId,
    String newStatus,
    String token,
  ) async {
    try {
      final response = await Dio().patch(
        '${ApiConfig.getBaseUrl()}/items/$itemId/status',
        data: {'status': newStatus},
        options: Options(headers: {'Authorization': 'Bearer $token'}),
      );

      if (response.statusCode == 200) {
        // Update local state
        final index = _items.indexWhere((item) => item.id == itemId);
        if (index != -1) {
          // Create updated item with new status
          final updatedItem = ItemModel.fromJson(response.data['item']);
          _items[index] = updatedItem;
          notifyListeners();
        }
        return true;
      }
      return false;
    } catch (e) {
      print("Error update status: $e");
      return false;
    }
  }

  // Delete item
  Future<bool> deleteItem(String itemId, String token) async {
    try {
      final response = await Dio().delete(
        '${ApiConfig.getBaseUrl()}/items/$itemId',
        options: Options(headers: {'Authorization': 'Bearer $token'}),
      );

      if (response.statusCode == 200) {
        // Remove from local state
        _items.removeWhere((item) => item.id == itemId);
        notifyListeners();
        return true;
      }
      return false;
    } catch (e) {
      print("Error delete item: $e");
      if (e is DioException) {
        print("Error response: ${e.response?.data}");
      }
      return false;
    }
  }
}
