import 'package:flutter/material.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:provider/provider.dart';

import 'controllers/auth_controller.dart';
import 'controllers/post_controller.dart';
import 'controllers/analytics_controller.dart';
import 'services/auth_service.dart';
import 'services/api_service.dart';
import 'screens/login_screen.dart';
import 'screens/dashboard_screen.dart';

// Points at the Express backend (localhost for the dev docker-compose setup,
// your Vercel deployment URL in production builds via --dart-define=API_BASE_URL=...).
const String kApiBaseUrl = String.fromEnvironment('API_BASE_URL', defaultValue: 'http://localhost:3000');

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Firebase.initializeApp();
  runApp(const SocialPostApp());
}

class SocialPostApp extends StatelessWidget {
  const SocialPostApp({super.key});

  @override
  Widget build(BuildContext context) {
    final authService = AuthService();
    final apiService = ApiService(baseUrl: kApiBaseUrl, authService: authService);

    return MultiProvider(
      providers: [
        Provider<AuthService>.value(value: authService),
        ChangeNotifierProvider(create: (_) => AuthController(authService: authService)),
        ChangeNotifierProvider(create: (_) => PostController(apiService: apiService)),
        ChangeNotifierProvider(create: (_) => AnalyticsController(apiService: apiService)),
      ],
      child: MaterialApp(
        title: 'Social Post AI',
        theme: ThemeData(colorSchemeSeed: Colors.deepPurple, useMaterial3: true),
        home: StreamBuilder(
          stream: authService.authStateChanges,
          builder: (context, snapshot) {
            if (snapshot.connectionState == ConnectionState.waiting) {
              return const Scaffold(body: Center(child: CircularProgressIndicator()));
            }
            return snapshot.data != null ? const DashboardScreen() : const LoginScreen();
          },
        ),
      ),
    );
  }
}
