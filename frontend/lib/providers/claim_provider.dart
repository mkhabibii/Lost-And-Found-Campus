import 'package:flutter/material.dart';
import 'package:dio/dio.dart';
import '../models/claim_model.dart';
import '../config/api_config.dart';

class ClaimProvider with ChangeNotifier {
  List<ClaimModel> _myClaims = [];
  List<ClaimModel> _claimsForItem = [];
  bool _isLoading = false;

  List<ClaimModel> get myClaims => _myClaims;
  List<ClaimModel> get claimsForItem => _claimsForItem;
  bool get isLoading => _isLoading;

  // Get pending claims count
  int get pendingClaimsCount =>
      _myClaims.where((claim) => claim.isPending).length;

  // Submit new claim
  Future<bool> submitClaim({
    required String itemId,
    required String description,
    String? proofImage,
    String? lastSeenLocation,
    required String token,
  }) async {
    try {
      final response = await Dio().post(
        '${ApiConfig.getBaseUrl()}/claims',
        data: {
          'itemId': itemId,
          'description': description,
          'proofImage': proofImage,
          'lastSeenLocation': lastSeenLocation,
        },
        options: Options(headers: {'Authorization': 'Bearer $token'}),
      );

      if (response.statusCode == 201) {
        // Refresh my claims
        await fetchMyClaims(token);
        return true;
      }
      return false;
    } catch (e) {
      print("❌ Error submit claim: $e");
      if (e is DioException) {
        print("Error response: ${e.response?.data}");
      }
      rethrow;
    }
  }

  // Get my submitted claims
  Future<void> fetchMyClaims(String token) async {
    _isLoading = true;
    notifyListeners();

    try {
      final response = await Dio().get(
        '${ApiConfig.getBaseUrl()}/claims/my-claims',
        options: Options(headers: {'Authorization': 'Bearer $token'}),
      );

      final List<dynamic> data = response.data;
      _myClaims = data.map((json) => ClaimModel.fromJson(json)).toList();
    } catch (e) {
      print("❌ Error fetch my claims: $e");
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  // Get claims for specific item (for finder)
  Future<void> fetchClaimsForItem(String itemId, String token) async {
    _isLoading = true;
    notifyListeners();

    try {
      final response = await Dio().get(
        '${ApiConfig.getBaseUrl()}/claims/item/$itemId',
        options: Options(headers: {'Authorization': 'Bearer $token'}),
      );

      final List<dynamic> data = response.data;
      _claimsForItem = data.map((json) => ClaimModel.fromJson(json)).toList();
    } catch (e) {
      print("❌ Error fetch claims for item: $e");
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  // Approve claim
  Future<bool> approveClaim({
    required String claimId,
    String? finderResponse,
    required String token,
  }) async {
    try {
      final response = await Dio().patch(
        '${ApiConfig.getBaseUrl()}/claims/$claimId/approve',
        data: {'finderResponse': finderResponse},
        options: Options(headers: {'Authorization': 'Bearer $token'}),
      );

      if (response.statusCode == 200) {
        // Update local state
        final index = _claimsForItem.indexWhere((claim) => claim.id == claimId);
        if (index != -1) {
          _claimsForItem[index] = ClaimModel.fromJson(response.data['claim']);
          notifyListeners();
        }
        return true;
      }
      return false;
    } catch (e) {
      print("❌ Error approve claim: $e");
      return false;
    }
  }

  // Reject claim
  Future<bool> rejectClaim({
    required String claimId,
    required String rejectionReason,
    required String token,
  }) async {
    try {
      final response = await Dio().patch(
        '${ApiConfig.getBaseUrl()}/claims/$claimId/reject',
        data: {'rejectionReason': rejectionReason},
        options: Options(headers: {'Authorization': 'Bearer $token'}),
      );

      if (response.statusCode == 200) {
        // Update local state
        final index = _claimsForItem.indexWhere((claim) => claim.id == claimId);
        if (index != -1) {
          _claimsForItem[index] = ClaimModel.fromJson(response.data['claim']);
          notifyListeners();
        }
        return true;
      }
      return false;
    } catch (e) {
      print("❌ Error reject claim: $e");
      return false;
    }
  }

  // Get claim count for item (for badge)
  Future<int> getClaimCount(String itemId, String token) async {
    try {
      final response = await Dio().get(
        '${ApiConfig.getBaseUrl()}/claims/item/$itemId/count',
        options: Options(headers: {'Authorization': 'Bearer $token'}),
      );

      return response.data['count'] ?? 0;
    } catch (e) {
      print("❌ Error get claim count: $e");
      return 0;
    }
  }

  // Get total pending claims count for all user's items (for navigation badge)
  int _myPendingClaimsCount = 0;
  int get myPendingClaimsCount => _myPendingClaimsCount;

  Future<void> fetchMyPendingClaimsCount(String token) async {
    try {
      final response = await Dio().get(
        '${ApiConfig.getBaseUrl()}/claims/my-pending-count',
        options: Options(headers: {'Authorization': 'Bearer $token'}),
      );

      _myPendingClaimsCount = response.data['count'] ?? 0;
      notifyListeners();
    } catch (e) {
      print("❌ Error get my pending claims count: $e");
    }
  }
}
