import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:provider/provider.dart';
import 'providers/auth_provider.dart';
import 'providers/item_provider.dart';
import 'providers/claim_provider.dart';
import 'providers/notification_provider.dart';
import 'providers/report_provider.dart';
import 'screens/auth/login_screen.dart';

void main() {
  runApp(
    MultiProvider(
      providers: [
        // 1. Daftarkan AuthProvider untuk urusan login/token
        ChangeNotifierProvider(create: (_) => AuthProvider()),
        // 2. Daftarkan ItemProvider untuk urusan data barang
        ChangeNotifierProvider(create: (_) => ItemProvider()),
        // 3. Daftarkan ClaimProvider untuk urusan claim barang
        ChangeNotifierProvider(create: (_) => ClaimProvider()),
        // 4. Daftarkan NotificationProvider untuk urusan notifikasi
        ChangeNotifierProvider(create: (_) => NotificationProvider()),
        // 5. Daftarkan ReportProvider untuk urusan laporan
        ChangeNotifierProvider(create: (_) => ReportProvider()),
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
      // Tambahkan localization delegates untuk bahasa Indonesia
      localizationsDelegates: const [
        GlobalMaterialLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
      ],
      supportedLocales: const [
        Locale('id', 'ID'), // Indonesian
        Locale('en', 'US'), // English
      ],
      locale: const Locale('id', 'ID'), // Set default locale to Indonesian
      theme: ThemeData(primarySwatch: Colors.blue, useMaterial3: true),
      home: const LoginScreen(),
    );
  }
}
