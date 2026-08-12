import 'package:flutter/foundation.dart';

import '../services/auth_service.dart';

enum AuthStatus { idle, loading, error }

class AuthController extends ChangeNotifier {
  final AuthService authService;

  AuthController({required this.authService});

  AuthStatus status = AuthStatus.idle;
  String? errorMessage;

  String? validateEmail(String? value) {
    if (value == null || value.trim().isEmpty) return 'Email is required';
    final emailRegex = RegExp(r'^[^@\s]+@[^@\s]+\.[^@\s]+$');
    if (!emailRegex.hasMatch(value.trim())) return 'Enter a valid email address';
    return null;
  }

  String? validatePassword(String? value) {
    if (value == null || value.isEmpty) return 'Password is required';
    if (value.length < 6) return 'Password must be at least 6 characters';
    return null;
  }

  Future<bool> login({required String email, required String password}) async {
    status = AuthStatus.loading;
    errorMessage = null;
    notifyListeners();

    try {
      await authService.signIn(email: email.trim(), password: password);
      status = AuthStatus.idle;
      notifyListeners();
      return true;
    } catch (err) {
      status = AuthStatus.error;
      errorMessage = _friendlyError(err);
      notifyListeners();
      return false;
    }
  }

  String _friendlyError(Object err) {
    final message = err.toString();
    if (message.contains('user-not-found') || message.contains('wrong-password')) {
      return 'Invalid email or password';
    }
    if (message.contains('network')) {
      return 'Network error, please try again';
    }
    return 'Something went wrong, please try again';
  }
}
