import 'package:firebase_auth/firebase_auth.dart';

class AuthService {
  final FirebaseAuth? _authOverride;

  AuthService({FirebaseAuth? auth}) : _authOverride = auth;

  // Resolved lazily so constructing an AuthService in tests (with no override)
  // never touches FirebaseAuth.instance unless a member that needs it is called.
  FirebaseAuth get _auth => _authOverride ?? FirebaseAuth.instance;

  Stream<User?> get authStateChanges => _auth.authStateChanges();

  User? get currentUser => _auth.currentUser;

  Future<String?> get idToken async => _auth.currentUser?.getIdToken();

  Future<UserCredential> signIn({required String email, required String password}) {
    return _auth.signInWithEmailAndPassword(email: email, password: password);
  }

  Future<UserCredential> signUp({required String email, required String password}) {
    return _auth.createUserWithEmailAndPassword(email: email, password: password);
  }

  Future<void> signOut() => _auth.signOut();
}
