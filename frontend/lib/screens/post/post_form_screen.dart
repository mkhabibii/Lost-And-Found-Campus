import 'dart:io';
import 'dart:typed_data';
import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import 'package:provider/provider.dart';
import 'package:dio/dio.dart';
import '../../providers/auth_provider.dart';
import '../../config/api_config.dart';
import 'package:flutter/foundation.dart' show kIsWeb;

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

  // MENGGUNAKAN XFile agar universal (Web & Mobile)
  XFile? _pickedFile;
  bool _isLoading = false;

  // Fungsi mengambil gambar
  Future<void> _pickImage(ImageSource source) async {
    final ImagePicker picker = ImagePicker();
    final XFile? file = await picker.pickImage(
      source: source,
      imageQuality: 50,
    );

    if (file != null) {
      setState(() {
        _pickedFile = file;
      });
    }
  }

  void _submitData() async {
    if (!_formKey.currentState!.validate()) return;
    if (_pickedFile == null) {
      ScaffoldMessenger.of(
        context,
      ).showSnackBar(const SnackBar(content: Text("Foto barang wajib ada!")));
      return;
    }

    setState(() => _isLoading = true);

    try {
      final authProvider = Provider.of<AuthProvider>(context, listen: false);

      // MEMBACA BYTES (Solusi untuk error _Namespace di Web)
      final Uint8List imageBytes = await _pickedFile!.readAsBytes();

      // Menyiapkan data Multipart (Teks + File)
      FormData formData = FormData.fromMap({
        "title": _titleController.text,
        "category": _selectedCategory,
        "status": widget.status,
        "location": _locationController.text,
        "date": DateTime.now().toIso8601String(),
        "description": _descController.text,
        "image": MultipartFile.fromBytes(imageBytes, filename: "upload.jpg"),
      });

      // Gunakan ApiConfig untuk URL yang dinamis
      String url = '${ApiConfig.getBaseUrl()}/items';

      print("🚀 Posting to: $url");

      final response = await Dio().post(
        url,
        data: formData,
        options: Options(
          headers: {"Authorization": "Bearer ${authProvider.token}"},
        ),
      );

      print("✅ Response: ${response.statusCode}");

      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text("Berhasil memposting!"),
            backgroundColor: Colors.green,
          ),
        );
        Navigator.popUntil(context, (route) => route.isFirst);
      }
    } catch (e) {
      String errorMessage = "Gagal mengirim postingan";

      if (e is DioException) {
        print("❌ DioException Type: ${e.type}");
        print("❌ DioException Message: ${e.message}");
        print("❌ Response: ${e.response?.data}");

        if (e.type == DioExceptionType.connectionTimeout ||
            e.type == DioExceptionType.receiveTimeout) {
          errorMessage = "Koneksi timeout. Periksa internet Anda.";
        } else if (e.type == DioExceptionType.connectionError) {
          errorMessage =
              "Tidak dapat terhubung ke server.\n\nPastikan:\n1. Backend sudah running (npm start)\n2. URL sudah benar\n3. HP dan laptop di WiFi yang sama (jika pakai HP)";
        } else if (e.response != null) {
          // Error dari server
          final statusCode = e.response!.statusCode;
          if (statusCode == 401) {
            errorMessage = "Sesi Anda habis. Silakan login ulang.";
          } else if (statusCode == 413) {
            errorMessage = "Ukuran foto terlalu besar. Maksimal 5MB.";
          } else if (statusCode == 400) {
            // Ambil pesan error dari server
            final serverMsg = e.response!.data;
            if (serverMsg is Map && serverMsg['msg'] != null) {
              errorMessage = serverMsg['msg'];
            } else {
              errorMessage = "Data tidak valid. Periksa kembali form Anda.";
            }
          } else {
            errorMessage = "Error $statusCode : ${e.response!.data}";
          }
        }
      } else {
        print("❌ Unknown Error: $e");
        errorMessage = "Terjadi kesalahan: ${e.toString()}";
      }

      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(errorMessage),
            backgroundColor: Colors.red,
            duration: const Duration(seconds: 5),
          ),
        );
      }
    } finally {
      if (mounted) setState(() => _isLoading = false);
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
                    child: _pickedFile == null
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
                                    _pickedFile!.path,
                                    fit: BoxFit.cover,
                                  )
                                : Image.file(
                                    File(_pickedFile!.path),
                                    fit: BoxFit.cover,
                                  ),
                          ),
                  ),
                ),
              ),
              const SizedBox(height: 20),

              TextFormField(
                controller: _titleController,
                decoration: const InputDecoration(labelText: "Nama Barang"),
                validator: (value) =>
                    value!.isEmpty ? "Judul wajib diisi" : null,
              ),

              DropdownButtonFormField(
                value: _selectedCategory,
                items: _categories
                    .map((c) => DropdownMenuItem(value: c, child: Text(c)))
                    .toList(),
                onChanged: (val) =>
                    setState(() => _selectedCategory = val as String),
                decoration: const InputDecoration(labelText: "Kategori"),
              ),

              TextFormField(
                controller: _locationController,
                decoration: const InputDecoration(labelText: "Lokasi"),
                validator: (value) =>
                    value!.isEmpty ? "Lokasi wajib diisi" : null,
              ),

              TextFormField(
                controller: _descController,
                maxLines: 3,
                decoration: const InputDecoration(
                  labelText: "Keterangan (Opsional)",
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
