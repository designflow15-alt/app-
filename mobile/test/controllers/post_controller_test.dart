import 'package:flutter_test/flutter_test.dart';
import 'package:social_post_app/controllers/post_controller.dart';
import 'package:social_post_app/models/post.dart';

import '../test_helpers/fakes.dart';

void main() {
  group('PostController.createAndOptimize', () {
    test('rejects an empty topic without calling the API', () async {
      final api = FakeApiService();
      final controller = PostController(apiService: api);

      final result = await controller.createAndOptimize(topic: '   ', tone: 'friendly', platforms: ['twitter']);

      expect(result, isFalse);
      expect(controller.status, PostCreationStatus.error);
      expect(controller.errorMessage, 'Topic cannot be empty');
      expect(api.lastCreatePlatforms, isNull);
    });

    test('rejects when no platforms are selected', () async {
      final controller = PostController(apiService: FakeApiService());

      final result = await controller.createAndOptimize(topic: 'Launch day', tone: 'friendly', platforms: []);

      expect(result, isFalse);
      expect(controller.errorMessage, 'Select at least one platform');
    });

    test('creates then optimizes a post successfully', () async {
      final api = FakeApiService();
      final controller = PostController(apiService: api);

      final result = await controller.createAndOptimize(
        topic: 'Launch day',
        tone: 'excited',
        platforms: ['twitter'],
      );

      expect(result, isTrue);
      expect(controller.status, PostCreationStatus.ready);
      expect(controller.postId, 'post-1');
      expect(controller.optimizedContent['twitter']?.content, 'Hello world');
      expect(api.lastCreatePlatforms, ['twitter']);
    });

    test('surfaces an error when optimization fails', () async {
      final api = FakeApiService()..throwOnOptimize = true;
      final controller = PostController(apiService: api);

      final result = await controller.createAndOptimize(topic: 'Launch day', tone: 'excited', platforms: ['twitter']);

      expect(result, isFalse);
      expect(controller.status, PostCreationStatus.error);
      expect(controller.errorMessage, contains('optimize failed'));
    });
  });

  group('PostController.distribute', () {
    test('refuses to distribute before anything is generated', () async {
      final controller = PostController(apiService: FakeApiService());

      final result = await controller.distribute();

      expect(result, isFalse);
      expect(controller.errorMessage, 'Nothing to distribute yet');
    });

    test('distributes generated content and stores results', () async {
      final api = FakeApiService();
      final controller = PostController(apiService: api);
      await controller.createAndOptimize(topic: 'Launch day', tone: 'excited', platforms: ['twitter']);

      final result = await controller.distribute();

      expect(result, isTrue);
      expect(controller.status, PostCreationStatus.distributed);
      expect(controller.distributionResults['twitter']?.status, 'sent');
      expect(api.lastDistributedPlatforms, isA<Map<String, PlatformContent>>());
    });
  });

  test('reset clears controller state', () async {
    final api = FakeApiService();
    final controller = PostController(apiService: api);
    await controller.createAndOptimize(topic: 'Launch day', tone: 'excited', platforms: ['twitter']);

    controller.reset();

    expect(controller.status, PostCreationStatus.idle);
    expect(controller.postId, isNull);
    expect(controller.optimizedContent, isEmpty);
  });
}
