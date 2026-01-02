class ClaimModel {
  final String id;
  final String itemId;
  final String claimerId;
  final String claimerName;
  final String claimerWhatsapp;
  final String description;
  final String? proofImage;
  final String lastSeenLocation;
  final String status; // 'pending', 'approved', 'rejected'
  final String? rejectionReason;
  final int attemptNumber;
  final String? previousClaimId;
  final String? finderResponse;
  final DateTime createdAt;
  final DateTime updatedAt;

  // Item data (populated)
  final String? itemTitle;
  final String? itemCategory;
  final String? itemLocation;
  final String? itemImagePath;
  final String? itemStatus;

  ClaimModel({
    required this.id,
    required this.itemId,
    required this.claimerId,
    required this.claimerName,
    required this.claimerWhatsapp,
    required this.description,
    this.proofImage,
    required this.lastSeenLocation,
    required this.status,
    this.rejectionReason,
    required this.attemptNumber,
    this.previousClaimId,
    this.finderResponse,
    required this.createdAt,
    required this.updatedAt,
    this.itemTitle,
    this.itemCategory,
    this.itemLocation,
    this.itemImagePath,
    this.itemStatus,
  });

  factory ClaimModel.fromJson(Map<String, dynamic> json) {
    // Handle itemId - bisa berupa String atau Object
    String? extractedItemTitle;
    String? extractedItemCategory;
    String? extractedItemLocation;
    String? extractedItemImagePath;
    String? extractedItemStatus;

    if (json['itemId'] is Map) {
      final itemData = json['itemId'] as Map<String, dynamic>;
      extractedItemTitle = itemData['title'];
      extractedItemCategory = itemData['category'];
      extractedItemLocation = itemData['location'];
      extractedItemImagePath = itemData['imagePath'];
      extractedItemStatus = itemData['status'];
    }

    return ClaimModel(
      id: json['_id'],
      itemId: json['itemId'] is String ? json['itemId'] : json['itemId']['_id'],
      claimerId: json['claimerId'] is String
          ? json['claimerId']
          : json['claimerId']['_id'],
      claimerName: json['claimerName'],
      claimerWhatsapp: json['claimerWhatsapp'],
      description: json['description'],
      proofImage: json['proofImage'],
      lastSeenLocation: json['lastSeenLocation'] ?? '',
      status: json['status'],
      rejectionReason: json['rejectionReason'],
      attemptNumber: json['attemptNumber'] ?? 1,
      previousClaimId: json['previousClaimId'],
      finderResponse: json['finderResponse'],
      createdAt: DateTime.parse(json['createdAt']),
      updatedAt: DateTime.parse(json['updatedAt']),
      itemTitle: extractedItemTitle,
      itemCategory: extractedItemCategory,
      itemLocation: extractedItemLocation,
      itemImagePath: extractedItemImagePath,
      itemStatus: extractedItemStatus,
    );
  }

  // Getters untuk UI
  bool get isPending => status == 'pending';
  bool get isApproved => status == 'approved';
  bool get isRejected => status == 'rejected';

  String get statusText {
    switch (status) {
      case 'pending':
        return 'Menunggu Verifikasi';
      case 'approved':
        return 'Disetujui';
      case 'rejected':
        return 'Ditolak';
      default:
        return status;
    }
  }

  String get statusEmoji {
    switch (status) {
      case 'pending':
        return '⏳';
      case 'approved':
        return '✅';
      case 'rejected':
        return '❌';
      default:
        return '📋';
    }
  }
}
