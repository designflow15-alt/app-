import 'package:firebase_auth/firebase_auth.dart';
import 'package:social_post_app/models/post.dart';
import 'package:social_post_app/models/analytics_summary.dart';
import 'package:social_post_app/services/api_service.dart';
import 'package:social_post_app/services/auth_service.dart';

/// Hand-rolled fake (rather than mockito + build_runner, which needs a Dart
/// SDK/code-gen step this environment doesn't run) so controller tests stay
/// pure-Dart and never touch Firebase or the network.
class FakeAuthService extends AuthService {
  bool throwOnSignIn = false;

  @override
  Future<String?> get idToken async => 'fake-token';

  @override
  Future<UserCredential> signIn({required String email, required String password}) async {
    if (throwOnSignIn) {
      throw FirebaseAuthException(code: 'wrong-password', message: 'wrong-password');
    }
    throw UnimplementedError('signIn success path is not exercised by these tests');
  }
}

class FakeApiService extends ApiService {
  FakeApiService() : super(baseUrl: 'http://localhost:3000', authService: FakeAuthService());

  bool throwOnCreate = false;
  bool throwOnOptimize = false;
  bool throwOnDistribute = false;
  bool throwOnAnalytics = false;

  Map<String, PlatformContent> optimizedResponse = {
    'twitter': const PlatformContent(content: 'Hello world', hashtags: ['hi']),
  };
  Map<String, PlatformDistributionStatus> distributionResponse = {
    'twitter': const PlatformDistributionStatus(status: 'sent'),
  };
  AnalyticsSummary analyticsResponse = const AnalyticsSummary(total: 5, succeeded: 4, failed: 1);

  List<String>? lastCreatePlatforms;
  Map<String, PlatformContent>? lastDistributedPlatforms;

  @override
  Future<Post> createPost({required String topic, required String tone, required List<String> platforms}) async {
    if (throwOnCreate) throw ApiException(500, 'create failed');
    lastCreatePlatforms = platforms;
    return Post(id: 'post-1', topic: topic, tone: tone, platforms: platforms, status: 'draft');
  }

  @override
  Future<Map<String, PlatformContent>> optimizePost({
    required String postId,
    required String topic,
    required String tone,
    required List<String> platforms,
  }) async {
    if (throwOnOptimize) throw ApiException(502, 'optimize failed');
    return optimizedResponse;
  }

  @override
  Future<Map<String, PlatformDistributionStatus>> distributePost({
    required String postId,
    required Map<String, PlatformContent> platforms,
  }) async {
    if (throwOnDistribute) throw ApiException(502, 'distribute failed');
    lastDistributedPlatforms = platforms;
    return distributionResponse;
  }

  @override
  Future<AnalyticsSummary> getAnalytics({DateTime? from, DateTime? to}) async {
    if (throwOnAnalytics) throw ApiException(500, 'analytics failed');
    return analyticsResponse;
  }
}
