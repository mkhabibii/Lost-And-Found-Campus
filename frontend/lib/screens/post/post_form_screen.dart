import 'dart:io';
import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import 'package:provider/provider.dart';
import 'package:dio/dio.dart';
import '../../providers/auth_provider.dart';
// import '../../services/api_service.dart';
import 'package:flutter/foundation.dart'
    show kIsWeb; // Untuk cek apakah sedang di Web

class PostFormScreen extends StatefulWidget {
  final String status; // Menerima "Hilang" atau "Ditemukan"
  const PostFormScreen({super.key, required this.status});

  @override
  State<PostFormScreen> createState() => _PostFormScreenState();
}

class _PostFormScreenState extends State<PostFormScreen> {
  final _formKey = GlobalKey<FormState>();
  final _titleController = TextEditingController();
  final _locationController = TextEditingController();
  final _descController = TextEditingController();

  String _selectedCategory = 'KTM';
  final List<String> _categories = [
    'KTM',
    'Elektronik',
    'Kunci',
    'Tas/Dompet',
    'Lainnya',
  ];

  File? _image; // Untuk menyimpan file gambar yang dipilih
  bool _isLoading = false;

  // Fungsi mengambil gambar
  Future<void> _pickImage(ImageSource source) async {
    final pickedFile = await ImagePicker().pickImage(
      source: source,
      imageQuality: 50,
    );
    if (pickedFile != null) {
      setState(() {
        _image = File(pickedFile.path);
      });
    }
  }

  void _submitData() async {
    if (!_formKey.currentState!.validate()) return;
    if (_image == null) {
      ScaffoldMessenger.of(
        context,
      ).showSnackBar(const SnackBar(content: Text("Foto barang wajib ada!")));
      return;
    }

    setState(() => _isLoading = true);

    try {
      final authProvider = Provider.of<AuthProvider>(context, listen: false);

      // Menyiapkan data Multipart (Teks + File)
      FormData formData = FormData.fromMap({
        "title": _titleController.text,
        "category": _selectedCategory,
        "status": widget.status,
        "location": _locationController.text,
        "date": DateTime.now().toIso8601String(),
        "description": _descController.text,
        "image": kIsWeb
            ? MultipartFile.fromBytes(
                await _image!.readAsBytes(),
                filename: "upload.jpg",
              )
            : await MultipartFile.fromFile(
                _image!.path,
                filename: "upload.jpg",
              ),
      });

      // Panggil API Service (Pastikan ApiService sudah mendukung FormData)
      await Dio().post(
        'http://localhost:3000/api/items',
        data: formData,
        options: Options(
          headers: {"Authorization": "Bearer ${authProvider.token}"},
        ),
      );

      if (mounted) {
        ScaffoldMessenger.of(
          context,
        ).showSnackBar(const SnackBar(content: Text("Berhasil memposting!")));
        Navigator.popUntil(
          context,
          (route) => route.isFirst,
        ); // Kembali ke Home
      }
    } catch (e) {
      print("Error Posting: $e");
      ScaffoldMessenger.of(
        context,
      ).showSnackBar(const SnackBar(content: Text("Gagal mengirim postingan")));
    } finally {
      setState(() => _isLoading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text("Detail Barang ${widget.status}")),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Form(
          key: _formKey,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Bagian Upload Foto
              Center(
                child: GestureDetector(
                  onTap: () => _showImageSourceOptions(),
                  child: Container(
                    height: 180,
                    width: double.infinity,
                    decoration: BoxDecoration(
                      color: Colors.grey[200],
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(color: Colors.grey[400]!),
                    ),
                    child: _image == null
                        ? const Column(
                            mainAxisAlignment: MainAxisAlignment.center,
                            children: [
                              Icon(Icons.camera_alt, size: 50),
                              Text("Tambah Foto Barang"),
                            ],
                          )
                        : ClipRRect(
                            borderRadius: BorderRadius.circular(12),
                            child: kIsWeb
                                ? Image.network(
                                    _image!.path,
                                    fit: BoxFit.cover,
                                  ) // Versi Web
                                : Image.file(
                                    _image!,
                                    fit: BoxFit.cover,
                                  ), // Versi HP (Android/iOS)
                          ),
                  ),
                ),
              ),
              const SizedBox(height: 20),

              // Input Judul
              TextFormField(
                controller: _titleController,
                decoration: const InputDecoration(
                  labelText: "Nama Barang (Contoh: KTM Hilang)",
                ),
                validator: (value) =>
                    value!.isEmpty ? "Judul wajib diisi" : null,
              ),

              // Dropdown Kategori
              DropdownButtonFormField(
                value: _selectedCategory,
                items: _categories
                    .map((c) => DropdownMenuItem(value: c, child: Text(c)))
                    .toList(),
                onChanged: (val) =>
                    setState(() => _selectedCategory = val as String),
                decoration: const InputDecoration(labelText: "Kategori"),
              ),

              // Lokasi
              TextFormField(
                controller: _locationController,
                decoration: const InputDecoration(
                  labelText: "Lokasi (Contoh: Kantin Teknik)",
                ),
                validator: (value) =>
                    value!.isEmpty ? "Lokasi wajib diisi" : null,
              ),

              // Deskripsi
              TextFormField(
                controller: _descController,
                maxLines: 3,
                decoration: const InputDecoration(
                  labelText: "Keterangan Tambahan (Opsional)",
                ),
              ),

              const SizedBox(height: 30),

              _isLoading
                  ? const Center(child: CircularProgressIndicator())
                  : SizedBox(
                      width: double.infinity,
                      child: ElevatedButton(
                        onPressed: _submitData,
                        style: ElevatedButton.styleFrom(
                          backgroundColor: Colors.blue,
                        ),
                        child: const Text(
                          "KIRIM POSTINGAN",
                          style: TextStyle(color: Colors.white),
                        ),
                      ),
                    ),
            ],
          ),
        ),
      ),
    );
  }

  void _showImageSourceOptions() {
    showModalBottomSheet(
      context: context,
      builder: (context) => SafeArea(
        child: Wrap(
          children: [
            ListTile(
              leading: const Icon(Icons.camera),
              title: const Text("Kamera"),
              onTap: () {
                Navigator.pop(context);
                _pickImage(ImageSource.camera);
              },
            ),
            ListTile(
              leading: const Icon(Icons.photo_library),
              title: const Text("Galeri"),
              onTap: () {
                Navigator.pop(context);
                _pickImage(ImageSource.gallery);
              },
            ),
          ],
        ),
      ),
    );
  }
}
