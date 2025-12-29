import 'package:flutter/material.dart';
import '../../models/item_model.dart';
import '../../services/api_service.dart';

class ItemDetailScreen extends StatelessWidget {
  final ItemModel item;

  const ItemDetailScreen({super.key, required this.item});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text("Detail Barang")),
      body: SingleChildScrollView(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Gambar Besar
            Image.network(
              "http://localhost:3000/${item.imagePath}",
              width: double.infinity,
              height: 300,
              fit: BoxFit.cover,
            ),
            Padding(
              padding: const EdgeInsets.all(20.0),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(
                        item.title,
                        style: const TextStyle(
                          fontSize: 24,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                      Chip(
                        label: Text(item.status),
                        backgroundColor: item.status == 'Hilang'
                            ? Colors.red[100]
                            : Colors.green[100],
                      ),
                    ],
                  ),
                  const SizedBox(height: 10),
                  Text(
                    "Lokasi: ${item.location}",
                    style: TextStyle(color: Colors.grey[700]),
                  ),
                  const Divider(height: 30),
                  const Text(
                    "Deskripsi:",
                    style: TextStyle(fontWeight: FontWeight.bold),
                  ),
                  const SizedBox(height: 8),
                  Text(item.description),
                  const SizedBox(height: 30),

                  // Tombol WhatsApp
                  SizedBox(
                    width: double.infinity,
                    child: ElevatedButton.icon(
                      onPressed: () {
                        ApiService.launchWhatsApp(
                          "08123456789", // Nanti ganti dengan item.userPhone jika ada di model
                          "Halo, saya ingin menanyakan terkait postingan '${item.title}' di aplikasi Lost & Found Kampus.",
                        );
                      },
                      icon: const Icon(Icons.message, color: Colors.white),
                      label: const Text(
                        "HUBUNGI PEMILIK (WA)",
                        style: TextStyle(color: Colors.white),
                      ),
                      style: ElevatedButton.styleFrom(
                        backgroundColor: Colors.green[600],
                        padding: const EdgeInsets.symmetric(vertical: 15),
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
