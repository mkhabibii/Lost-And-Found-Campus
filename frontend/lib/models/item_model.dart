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


  factory ItemModel.fromJson(Map<String, dynamic> json) {


    // Handle userId, String atau Object
    String extractedUserId;
    String extractedUserName;
    String extractedUserWhatsapp;

    if (json['userId'] is String) {

      extractedUserId = json['userId'];
      extractedUserName = 'Unknown';
      extractedUserWhatsapp = '';
    } else if (json['userId'] is Map) {
      extractedUserId = json['userId']['_id'] ?? json['userId']['id'] ?? '';
      extractedUserName = json['userId']['name'] ?? 'Unknown';
      extractedUserWhatsapp = json['userId']['whatsapp'] ?? '';

    } else {

      extractedUserId = '';
      extractedUserName = 'Unknown';
      extractedUserWhatsapp = '';
    }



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
