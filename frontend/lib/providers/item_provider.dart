import 'package:flutter/material.dart';
import 'package:dio/dio.dart';
import '../models/item_model.dart';

class ItemProvider with ChangeNotifier {
  List<ItemModel> _items = [];
  bool _isLoading = false;

  List<ItemModel> get items => _items;
  bool get isLoading => _isLoading;

  Future<void> fetchItems() async {
    _isLoading = true;
    notifyListeners();

    try {
      final response = await Dio().get('http://localhost:3000/api/items');
      final List<dynamic> data = response.data;
      _items = data.map((json) => ItemModel.fromJson(json)).toList();
    } catch (e) {
      print("Error ambil data: $e");
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }
}
