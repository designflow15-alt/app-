class PlatformContent {
  final String content;
  final List<String> hashtags;

  const PlatformContent({required this.content, required this.hashtags});

  factory PlatformContent.fromJson(Map<String, dynamic> json) {
    return PlatformContent(
      content: json['content'] as String? ?? '',
      hashtags: (json['hashtags'] as List<dynamic>? ?? []).map((e) => e.toString()).toList(),
    );
  }
}

class PlatformDistributionStatus {
  final String status; // 'sent' | 'failed'
  final String? error;

  const PlatformDistributionStatus({required this.status, this.error});

  factory PlatformDistributionStatus.fromJson(Map<String, dynamic> json) {
    return PlatformDistributionStatus(
      status: json['status'] as String? ?? 'unknown',
      error: json['error'] as String?,
    );
  }

  bool get isSent => status == 'sent';
}

class Post {
  final String id;
  final String topic;
  final String tone;
  final List<String> platforms;
  final String status;
  final Map<String, PlatformContent>? optimized;
  final Map<String, PlatformDistributionStatus>? distribution;

  const Post({
    required this.id,
    required this.topic,
    required this.tone,
    required this.platforms,
    required this.status,
    this.optimized,
    this.distribution,
  });

  factory Post.fromJson(Map<String, dynamic> json) {
    return Post(
      id: json['id'] as String,
      topic: json['topic'] as String? ?? '',
      tone: json['tone'] as String? ?? 'friendly',
      platforms: (json['platforms'] as List<dynamic>? ?? []).map((e) => e.toString()).toList(),
      status: json['status'] as String? ?? 'draft',
      optimized: (json['optimized'] as Map<String, dynamic>?)?.map(
        (key, value) => MapEntry(key, PlatformContent.fromJson(value as Map<String, dynamic>)),
      ),
      distribution: (json['distribution'] as Map<String, dynamic>?)?.map(
        (key, value) => MapEntry(key, PlatformDistributionStatus.fromJson(value as Map<String, dynamic>)),
      ),
    );
  }
}
