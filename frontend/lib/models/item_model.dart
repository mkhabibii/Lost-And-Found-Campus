class ItemModel {
  final String id;
  final String title;
  final String category;
  final String status;
  final String location;
  final String description;
  final String imagePath;
  final String userName;
  final String userId;
  final String userWhatsapp;
  final String date;
  final DateTime createdAt;

  ItemModel({
    required this.id,
    required this.title,
    required this.category,
    required this.status,
    required this.location,
    required this.description,
    required this.imagePath,
    required this.userName,
    required this.userId,
    required this.userWhatsapp,
    required this.date,
    required this.createdAt,
  });

  // Fungsi untuk mengubah JSON dari Backend menjadi Object Flutter
  factory ItemModel.fromJson(Map<String, dynamic> json) {
    // Debug: Print raw JSON
    print("🔍 RAW JSON for item: ${json['title']}");
    print("🔍 userId type: ${json['userId'].runtimeType}");
    print("🔍 userId value: ${json['userId']}");

    // Handle userId - bisa berupa String atau Object
    String extractedUserId;
    String extractedUserName;
    String extractedUserWhatsapp;

    if (json['userId'] is String) {
      // Jika userId adalah string langsung
      print("⚠️ userId is String: ${json['userId']}");
      extractedUserId = json['userId'];
      extractedUserName = 'Unknown';
      extractedUserWhatsapp = '';
    } else if (json['userId'] is Map) {
      // Jika userId adalah object (populated)
      print("✅ userId is Map (populated)");
      print("🔍 userId Map content: ${json['userId']}");
      extractedUserId = json['userId']['_id'] ?? json['userId']['id'] ?? '';
      extractedUserName = json['userId']['name'] ?? 'Unknown';
      extractedUserWhatsapp = json['userId']['whatsapp'] ?? '';
      print("📱 Extracted whatsapp: $extractedUserWhatsapp");
    } else {
      print("❌ userId is neither String nor Map!");
      extractedUserId = '';
      extractedUserName = 'Unknown';
      extractedUserWhatsapp = '';
    }

    print("✅ Final userWhatsapp: $extractedUserWhatsapp");
    print("---");

    return ItemModel(
      id: json['_id'],
      title: json['title'],
      category: json['category'],
      status: json['status'],
      location: json['location'],
      description: json['description'] ?? '',
      imagePath: json['imagePath'] != null
          ? json['imagePath'].replaceAll('\\', '/')
          : '',
      userName: extractedUserName,
      userId: extractedUserId,
      userWhatsapp: extractedUserWhatsapp,
      date: json['date'] ?? json['createdAt'],
      createdAt: DateTime.parse(json['createdAt']),
    );
  }
}
