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
    required this.date,
    required this.createdAt,
  });

  // Fungsi untuk mengubah JSON dari Backend menjadi Object Flutter
  factory ItemModel.fromJson(Map<String, dynamic> json) {
    return ItemModel(
      id: json['_id'],
      title: json['title'],
      category: json['category'],
      status: json['status'],
      location: json['location'],
      description: json['description'] ?? '',
      // Sesuaikan URL dengan server kamu (localhost:3000)
      imagePath: json['imagePath'] != null
          ? json['imagePath'].replaceAll('\\', '/')
          : '',
      userName: json['userId']['name'],
      userId: json['userId']['_id'],
      date: json['date'] ?? json['createdAt'],
      createdAt: DateTime.parse(json['createdAt']),
    );
  }
}
