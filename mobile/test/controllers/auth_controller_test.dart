import 'package:flutter_test/flutter_test.dart';
import 'package:social_post_app/controllers/auth_controller.dart';

import '../test_helpers/fakes.dart';

void main() {
  group('AuthController validators', () {
    late AuthController controller;

    setUp(() {
      controller = AuthController(authService: FakeAuthService());
    });

    test('validateEmail rejects empty input', () {
      expect(controller.validateEmail(''), isNotNull);
      expect(controller.validateEmail(null), isNotNull);
    });

    test('validateEmail rejects malformed addresses', () {
      expect(controller.validateEmail('not-an-email'), isNotNull);
    });

    test('validateEmail accepts a valid address', () {
      expect(controller.validateEmail('user@example.com'), isNull);
    });

    test('validatePassword rejects short passwords', () {
      expect(controller.validatePassword('123'), isNotNull);
    });

    test('validatePassword accepts a 6+ character password', () {
      expect(controller.validatePassword('secret123'), isNull);
    });
  });

  group('AuthController login', () {
    test('sets an error message and idle status on failure', () async {
      final fakeAuth = FakeAuthService()..throwOnSignIn = true;
      final controller = AuthController(authService: fakeAuth);

      final result = await controller.login(email: 'user@example.com', password: 'wrongpass');

      expect(result, isFalse);
      expect(controller.status, AuthStatus.error);
      expect(controller.errorMessage, 'Invalid email or password');
    });
  });
}
