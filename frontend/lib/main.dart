import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'providers/auth_provider.dart';
import 'providers/item_provider.dart';
import 'screens/auth/login_screen.dart';
import 'screens/home/home_screen.dart';

void main() {
  runApp(
    MultiProvider(
      providers: [
        // 1. Daftarkan AuthProvider untuk urusan login/token
        ChangeNotifierProvider(create: (_) => AuthProvider()),
        // 2. Daftarkan ItemProvider untuk urusan data barang
        ChangeNotifierProvider(create: (_) => ItemProvider()),
      ],
      child: const MyApp(),
    ),
  );
}

class MyApp extends StatelessWidget {
  const MyApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Lost & Found Kampus',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        primarySwatch: Colors.blue,
        useMaterial3: true, // Biar tampilan lebih modern ala Android 13+
      ),
      // Cek apakah user sudah login atau belum (opsional untuk UAS)
      // Untuk ngetes sementara, arahkan langsung ke HomeScreen atau LoginScreen
      home: const LoginScreen(),
    );
  }
}
