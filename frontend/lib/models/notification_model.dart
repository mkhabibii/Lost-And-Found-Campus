class NotificationModel {
  final String id;
  final String userId;
  final String type; // claim_approved, claim_rejected, new_claim, item_found
  final String title;
  final String message;
  final String? claimId;
  final String? itemId;
  final bool isRead;
  final DateTime createdAt;

  NotificationModel({
    required this.id,
    required this.userId,
    required this.type,
    required this.title,
    required this.message,
    this.claimId,
    this.itemId,
    required this.isRead,
    required this.createdAt,
  });

  factory NotificationModel.fromJson(Map<String, dynamic> json) {
    // Handle claimId - bisa string atau object (populated)
    String? claimId;
    if (json['claimId'] != null) {
      if (json['claimId'] is String) {
        claimId = json['claimId'];
      } else if (json['claimId'] is Map) {
        claimId = json['claimId']['_id'];
      }
    }

    // Handle itemId - bisa string atau object (populated)
    String? itemId;
    if (json['itemId'] != null) {
      if (json['itemId'] is String) {
        itemId = json['itemId'];
      } else if (json['itemId'] is Map) {
        itemId = json['itemId']['_id'];
      }
    }

    return NotificationModel(
      id: json['_id'] ?? '',
      userId: json['userId'] ?? '',
      type: json['type'] ?? '',
      title: json['title'] ?? '',
      message: json['message'] ?? '',
      claimId: claimId,
      itemId: itemId,
      isRead: json['isRead'] ?? false,
      createdAt: DateTime.parse(json['createdAt']),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      '_id': id,
      'userId': userId,
      'type': type,
      'title': title,
      'message': message,
      'claimId': claimId,
      'itemId': itemId,
      'isRead': isRead,
      'createdAt': createdAt.toIso8601String(),
    };
  }

  // Helper getters
  bool get isClaimApproved => type == 'claim_approved';
  bool get isClaimRejected => type == 'claim_rejected';
  bool get isNewClaim => type == 'new_claim';

  String get typeIcon {
    switch (type) {
      case 'claim_approved':
        return '✅';
      case 'claim_rejected':
        return '❌';
      case 'new_claim':
        return '🔔';
      case 'item_found':
        return '🎉';
      default:
        return '📬';
    }
  }
}
