import 'package:flutter/foundation.dart';

import '../models/post.dart';
import '../services/api_service.dart';

enum PostCreationStatus { idle, creating, optimizing, ready, distributing, distributed, error }

const List<String> kAvailableTones = ['friendly', 'professional', 'excited', 'witty', 'informative'];
const List<String> kAvailablePlatforms = ['twitter', 'instagram', 'linkedin', 'facebook', 'tiktok'];

class PostController extends ChangeNotifier {
  final ApiService apiService;

  PostController({required this.apiService});

  PostCreationStatus status = PostCreationStatus.idle;
  String? errorMessage;
  String? postId;
  Map<String, PlatformContent> optimizedContent = {};
  Map<String, PlatformDistributionStatus> distributionResults = {};

  Future<bool> createAndOptimize({
    required String topic,
    required String tone,
    required List<String> platforms,
  }) async {
    if (topic.trim().isEmpty) {
      errorMessage = 'Topic cannot be empty';
      status = PostCreationStatus.error;
      notifyListeners();
      return false;
    }
    if (platforms.isEmpty) {
      errorMessage = 'Select at least one platform';
      status = PostCreationStatus.error;
      notifyListeners();
      return false;
    }

    status = PostCreationStatus.creating;
    errorMessage = null;
    notifyListeners();

    try {
      final post = await apiService.createPost(topic: topic, tone: tone, platforms: platforms);
      postId = post.id;

      status = PostCreationStatus.optimizing;
      notifyListeners();

      optimizedContent = await apiService.optimizePost(
        postId: post.id,
        topic: topic,
        tone: tone,
        platforms: platforms,
      );

      status = PostCreationStatus.ready;
      notifyListeners();
      return true;
    } catch (err) {
      status = PostCreationStatus.error;
      errorMessage = err.toString();
      notifyListeners();
      return false;
    }
  }

  Future<bool> distribute() async {
    if (postId == null || optimizedContent.isEmpty) {
      errorMessage = 'Nothing to distribute yet';
      status = PostCreationStatus.error;
      notifyListeners();
      return false;
    }

    status = PostCreationStatus.distributing;
    notifyListeners();

    try {
      distributionResults = await apiService.distributePost(postId: postId!, platforms: optimizedContent);
      status = PostCreationStatus.distributed;
      notifyListeners();
      return true;
    } catch (err) {
      status = PostCreationStatus.error;
      errorMessage = err.toString();
      notifyListeners();
      return false;
    }
  }

  void reset() {
    status = PostCreationStatus.idle;
    errorMessage = null;
    postId = null;
    optimizedContent = {};
    distributionResults = {};
    notifyListeners();
  }
}
