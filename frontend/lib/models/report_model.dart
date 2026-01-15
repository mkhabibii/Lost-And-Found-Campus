class Report {
  final String id;
  final String reporterId;
  final String reportedItemId;
  final String reportedUserId;
  final String category;
  final String description;
  final String? proofImage;
  final String status;
  final String? adminNote;
  final String? reviewedBy;
  final DateTime? reviewedAt;
  final DateTime createdAt;
  final DateTime updatedAt;

  // Populated fields (optional)
  final ReportedItem? reportedItem;
  final ReportedUser? reportedUser;
  final ReviewedByUser? reviewedByUser;

  Report({
    required this.id,
    required this.reporterId,
    required this.reportedItemId,
    required this.reportedUserId,
    required this.category,
    required this.description,
    this.proofImage,
    required this.status,
    this.adminNote,
    this.reviewedBy,
    this.reviewedAt,
    required this.createdAt,
    required this.updatedAt,
    this.reportedItem,
    this.reportedUser,
    this.reviewedByUser,
  });

  factory Report.fromJson(Map<String, dynamic> json) {
    return Report(
      id: json['_id'] ?? '',
      reporterId: json['reporterId'] is String
          ? json['reporterId']
          : json['reporterId']?['_id'] ?? '',
      reportedItemId: json['reportedItemId'] is String
          ? json['reportedItemId']
          : json['reportedItemId']?['_id'] ?? '',
      reportedUserId: json['reportedUserId'] is String
          ? json['reportedUserId']
          : json['reportedUserId']?['_id'] ?? '',
      category: json['category'] ?? '',
      description: json['description'] ?? '',
      proofImage: json['proofImage'],
      status: json['status'] ?? 'Pending',
      adminNote: json['adminNote'],
      reviewedBy: json['reviewedBy'] is String
          ? json['reviewedBy']
          : json['reviewedBy']?['_id'],
      reviewedAt: json['reviewedAt'] != null
          ? DateTime.parse(json['reviewedAt'])
          : null,
      createdAt: DateTime.parse(json['createdAt']),
      updatedAt: DateTime.parse(json['updatedAt']),
      reportedItem: json['reportedItemId'] is Map
          ? ReportedItem.fromJson(json['reportedItemId'])
          : null,
      reportedUser: json['reportedUserId'] is Map
          ? ReportedUser.fromJson(json['reportedUserId'])
          : null,
      reviewedByUser: json['reviewedBy'] is Map
          ? ReviewedByUser.fromJson(json['reviewedBy'])
          : null,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      '_id': id,
      'reporterId': reporterId,
      'reportedItemId': reportedItemId,
      'reportedUserId': reportedUserId,
      'category': category,
      'description': description,
      'proofImage': proofImage,
      'status': status,
      'adminNote': adminNote,
      'reviewedBy': reviewedBy,
      'reviewedAt': reviewedAt?.toIso8601String(),
      'createdAt': createdAt.toIso8601String(),
      'updatedAt': updatedAt.toIso8601String(),
    };
  }
}

// Helper class untuk reported item (populated)
class ReportedItem {
  final String id;
  final String title;
  final String? imagePath;
  final String status;
  final String category;

  ReportedItem({
    required this.id,
    required this.title,
    this.imagePath,
    required this.status,
    required this.category,
  });

  factory ReportedItem.fromJson(Map<String, dynamic> json) {
    return ReportedItem(
      id: json['_id'] ?? '',
      title: json['title'] ?? '',
      imagePath: json['imagePath'],
      status: json['status'] ?? '',
      category: json['category'] ?? '',
    );
  }
}

// Helper class untuk reported user (populated)
class ReportedUser {
  final String id;
  final String name;
  final String email;

  ReportedUser({required this.id, required this.name, required this.email});

  factory ReportedUser.fromJson(Map<String, dynamic> json) {
    return ReportedUser(
      id: json['_id'] ?? '',
      name: json['name'] ?? '',
      email: json['email'] ?? '',
    );
  }
}

// Helper class untuk reviewed by user (populated)
class ReviewedByUser {
  final String id;
  final String name;
  final String email;

  ReviewedByUser({required this.id, required this.name, required this.email});

  factory ReviewedByUser.fromJson(Map<String, dynamic> json) {
    return ReviewedByUser(
      id: json['_id'] ?? '',
      name: json['name'] ?? '',
      email: json['email'] ?? '',
    );
  }
}
