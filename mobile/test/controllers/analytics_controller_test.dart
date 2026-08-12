import 'package:flutter_test/flutter_test.dart';
import 'package:social_post_app/controllers/analytics_controller.dart';
import 'package:social_post_app/models/analytics_summary.dart';

import '../test_helpers/fakes.dart';

void main() {
  test('load fetches and stores the analytics summary', () async {
    final api = FakeApiService()..analyticsResponse = const AnalyticsSummary(total: 10, succeeded: 8, failed: 2);
    final controller = AnalyticsController(apiService: api);

    await controller.load();

    expect(controller.isLoading, isFalse);
    expect(controller.summary.total, 10);
    expect(controller.summary.successRate, 0.8);
  });

  test('load surfaces an error message on failure', () async {
    final api = FakeApiService()..throwOnAnalytics = true;
    final controller = AnalyticsController(apiService: api);

    await controller.load();

    expect(controller.isLoading, isFalse);
    expect(controller.errorMessage, contains('analytics failed'));
  });

  test('setDateRange stores the range and reloads', () async {
    final api = FakeApiService();
    final controller = AnalyticsController(apiService: api);
    final from = DateTime(2026, 1, 1);
    final to = DateTime(2026, 1, 31);

    await controller.setDateRange(from, to);

    expect(controller.from, from);
    expect(controller.to, to);
    expect(controller.summary.total, api.analyticsResponse.total);
  });
}
